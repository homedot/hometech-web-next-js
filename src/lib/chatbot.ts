/**
 * HCS Concierge: a scripted assistant (no AI service, no API key).
 * `respond()` turns what the visitor typed or tapped into the bot's next replies.
 *
 * How it "understands":
 *  - text is normalised (typos, chat shorthand, a few Manglish words) in ./chat/nlp
 *  - every topic is scored, and the best match wins; close calls get "Did you mean…?"
 *  - it remembers the last topic, so "how much?" or "yes" make sense as follow-ups
 *  - phone numbers / emails typed anywhere start a callback request
 *  - home-improvement questions are matched against our YouTube videos
 * All answers come from the site's own content, so they stay accurate.
 */
import { careerPerks, heroStats, jobOpenings, products, serviceOptions, services, testimonials, videos, workSteps } from "@/constants/content";
import { footerLinks, siteConfig, trustedBrands } from "@/constants/site";
import { GENERAL_APPLICATION, experienceOptions } from "@/lib/careers";
import { EMAIL_RE, PHONE_RE, normalize, scoreKeywords, tokenize, wordMatch } from "@/lib/chat/nlp";
import { formatViews, isEmail } from "@/lib/utils";
import type { Enquiry } from "@/types";

export type ChatChip = {
  label: string;
  /** Command sent to `respond()` instead of parsing the label, e.g. "products" or "price:smart-home" */
  value: string;
  tone?: "default" | "muted";
};

export type ChatCard = {
  title: string;
  text: string;
  href: string;
  image?: string;
  icon?: string;
  /** Opens in a new tab (YouTube) */
  external?: boolean;
};

export type ChatLink = {
  label: string;
  href: string;
  icon: "call" | "whatsapp" | "directions" | "mail" | "arrow";
};

export type ChatMessage = {
  id: string;
  from: "bot" | "user";
  text: string;
  time: number;
  chips?: ChatChip[];
  cards?: ChatCard[];
  links?: ChatLink[];
  tone?: "success" | "error";
};

export type BotMessage = Omit<ChatMessage, "id" | "time" | "from">;

type LeadStep = "service" | "name" | "company" | "phone" | "email" | "message";

/** A job application collected in the chat; the widget adds the CV file when sending */
export type Application = {
  role: string;
  name: string;
  email: string;
  phone: string;
  location: string;
  experience: string;
  linkedin: string;
  message: string;
};

type ApplyStep = keyof Application | "cv" | "consent";
/** `cv` holds the attached file's name; the file itself stays in the widget */
type ApplyData = Partial<Application> & { cv?: string; consent?: true };

export type ChatState = {
  /** `note` is context we add to the enquiry ourselves, e.g. which product was asked about */
  lead: null | { step: LeadStep; data: Partial<Enquiry>; note?: string };
  /** Job application in progress */
  apply?: null | { step: ApplyStep; data: ApplyData };
  /** Last topic discussed, for follow-ups like "how much?" */
  topic?: string;
  /** What "yes" / "sure" should do after the last reply */
  next?: string;
  /** Replies in a row we couldn't understand */
  misses?: number;
};

export type BotReply = {
  messages: BotMessage[];
  state: ChatState;
  /** Set when the quote flow is complete: the widget sends this to /api/contact */
  submit?: Enquiry;
  /** Set when the job application is complete: the widget sends it with the CV to /api/careers */
  apply?: Application;
};

/** Chip value the widget handles itself: opens the file picker for the CV */
export const UPLOAD_CV = "upload:cv";

export const initialChatState: ChatState = { lead: null };

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const pick = <T,>(items: T[]) => items[Math.floor(Math.random() * items.length)];

export const mainMenu: ChatChip[] = [
  { label: "Products & pricing", value: "products" },
  { label: "Our services", value: "services" },
  { label: "Real estate marketing", value: "realestate" },
  { label: "Websites & digital", value: "digital" },
  { label: "Request a quote", value: "quote" },
  { label: "Careers & apply", value: "careers" },
  { label: "About us", value: "about" },
  { label: "Contact & location", value: "contact" },
];

const menuChip: ChatChip = { label: "Main menu", value: "menu", tone: "muted" };
const cancelChip: ChatChip = { label: "Cancel", value: "cancel", tone: "muted" };
const quoteChip: ChatChip = { label: "Request a quote", value: "quote" };

export const whatsappLink = (text?: string) =>
  text ? `${siteConfig.whatsapp}?text=${encodeURIComponent(text)}` : siteConfig.whatsapp;

const contactLinks: ChatLink[] = [
  { label: "Call us", href: siteConfig.phoneHref, icon: "call" },
  { label: "WhatsApp", href: whatsappLink("Hello HCS, I'd like to know more."), icon: "whatsapp" },
  { label: "Directions", href: siteConfig.directionsUrl, icon: "directions" },
  { label: "Email", href: `mailto:${siteConfig.email}`, icon: "mail" },
];

/** Office hours: Mon–Sat, 9 AM – 7 PM, Kochi time */
function officeStatus() {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kolkata",
    weekday: "short",
    hour: "numeric",
    hourCycle: "h23",
  }).formatToParts(new Date());
  const day = parts.find((p) => p.type === "weekday")?.value;
  const hour = Number(parts.find((p) => p.type === "hour")?.value);
  const open = day !== "Sun" && hour >= 9 && hour < 19;
  return {
    open,
    text: open
      ? "Our office is open right now, so a specialist can respond quickly."
      : "Our office is closed at the moment. We reopen at 9:00 AM (Mon – Sat), and requests left here are handled first thing.",
  };
}

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export function welcomeMessages(): BotMessage[] {
  return [
    { text: `${greeting()}, and welcome to ${siteConfig.name}.` },
    {
      text: "I'm the HCS Concierge. Ask me anything about our products, pricing, services or projects, in your own words, or choose a topic below.",
      chips: mainMenu,
    },
  ];
}

/* ------------------------------------------------------------------ */
/* Answers                                                             */
/* ------------------------------------------------------------------ */

type Product = (typeof products)[number];

const productCard = (p: Product): ChatCard => ({
  title: p.name,
  text: p.summary,
  href: `/products/${p.id}`,
  image: p.image,
});

const serviceCard = (title: string): ChatCard => {
  const s = services.find((x) => x.title === title)!;
  return { title: s.title, text: s.description, href: s.href, icon: s.icon };
};

const productsAnswer = (): BotMessage[] => [
  {
    text: "We supply home-related products to builders in project volumes, at wholesale developer pricing. Our main categories:",
    cards: products.map(productCard),
  },
  {
    text: "Which category are you sourcing for? I can share details or arrange pricing.",
    chips: [...products.map((p) => ({ label: p.name, value: `product:${p.id}` })), menuChip],
  },
];

const productAnswer = (p: Product): BotMessage[] => [
  {
    text: `${p.name}: ${p.summary}\n\nWhat's included:\n${p.highlights.map((h) => `•  ${h}`).join("\n")}`,
    cards: [productCard(p)],
  },
  {
    text: `Would you like wholesale pricing for ${p.name.toLowerCase()}?`,
    chips: [
      { label: `Yes, request pricing`, value: `price:${p.id}` },
      { label: "Other products", value: "products" },
      menuChip,
    ],
  },
];

const productPriceAnswer = (p: Product): BotMessage[] => [
  {
    text: `Pricing for ${p.name.toLowerCase()} depends on the brand, specification and quantity. As a B2B supplier we offer wholesale developer pricing, and we prepare a tailored quote for each project, usually against your BOQ.`,
    cards: [productCard(p)],
  },
  {
    text: "Shall I arrange a quote? It takes less than a minute.",
    chips: [
      { label: "Yes, get a quote", value: `price:${p.id}` },
      { label: `About ${p.name}`, value: `product:${p.id}` },
      menuChip,
    ],
  },
];

const priceAnswer = (): BotMessage[] => [
  {
    text: "Our prices depend on the product, brand, specification and order volume. We work at wholesale developer pricing and send a tailored quote for each project rather than a fixed price list.\n\nWhich product are you looking for?",
    chips: [...products.map((p) => ({ label: p.name, value: `pricefor:${p.id}` })), quoteChip],
  },
];

const servicesAnswer = (): BotMessage[] => [
  {
    text: "Hometech supports builders and developers across seven core services:",
    cards: services.map((s) => serviceCard(s.title)),
  },
  { text: "Which of these is relevant to your project?", chips: [quoteChip, { label: "How we work", value: "process" }, menuChip] },
];

const professionalAnswer = (): BotMessage[] => [
  {
    text: "Our professional services team supports contractors with MEP consulting, interior fit-out teams and technical procurement.",
    cards: [serviceCard("Home Related Professional Services")],
    chips: [
      { label: "Discuss my project", value: "quote:Home Related Professional Services" },
      { label: "All services", value: "services" },
      menuChip,
    ],
  },
];

const realEstateAnswer = (): BotMessage[] => [
  {
    text: `${services.find((x) => x.title === "Real Estate Marketing")!.description}\n\nResults so far: 14,200+ qualified leads, 3,850+ site visits and 640+ unit bookings for our developers.`,
    cards: [serviceCard("Real Estate Marketing")],
  },
  {
    text: "Are you planning a project launch?",
    chips: [
      { label: "Yes, plan a launch", value: "quote:Real Estate Marketing" },
      { label: "Websites & digital", value: "digital" },
      menuChip,
    ],
  },
];

const digitalAnswer = (): BotMessage[] => [
  {
    text: "Our digital team builds what developers need to sell units online:",
    cards: ["Web Development", "Digital Marketing", "Content Creation"].map(serviceCard),
    chips: [
      { label: "Enquire: Web Development", value: "quote:Web Development" },
      { label: "Enquire: Digital Marketing", value: "quote:Digital Marketing" },
      { label: "Enquire: Content Creation", value: "quote:Content Creation" },
      menuChip,
    ],
  },
];

const contentAnswer = (): BotMessage[] => [
  {
    text: "We produce drone site reels, architectural walkthrough films and B2B social media content for developers, plus monthly progress reels that build buyer and investor confidence.",
    cards: [serviceCard("Content Creation")],
    chips: [{ label: "Enquire about content", value: "quote:Content Creation" }, { label: "Our YouTube channel", value: "youtube" }, menuChip],
  },
];

const partnershipAnswer = (): BotMessage[] => [
  {
    text: "We partner with manufacturers, contractors, architects and consultants through:\n•  Joint brand promotion at builder showcases and trade events\n•  Co-marketing campaigns and product launch spotlights\n•  Referral & affiliate programs with transparent commission tiers",
    cards: [serviceCard("Promotion / Collaboration / Affiliation")],
    chips: [{ label: "Discuss a partnership", value: "quote:Promotion / Collaboration / Affiliation" }, menuChip],
  },
];

const contactAnswer = (): BotMessage[] => [
  {
    text: `Our office\n${siteConfig.address}\n\nBusiness hours\n${siteConfig.hours}\n\nPhone: ${siteConfig.phone}\nEmail: ${siteConfig.email}`,
    links: contactLinks,
    chips: [{ label: "Request a callback", value: "quote" }, menuChip],
  },
];

const hoursAnswer = (): BotMessage[] => [
  {
    text: `We're available ${siteConfig.hours.replace("Mon – Sat:", "Monday to Saturday,")} (IST). ${officeStatus().text}`,
    links: contactLinks.slice(0, 2),
    chips: [{ label: "Request a callback", value: "quote" }, menuChip],
  },
];

const careersAnswer = (): BotMessage[] => [
  {
    text: jobOpenings.length
      ? `Yes, we're hiring. Current openings:\n${jobOpenings.map((j) => `•  ${j.title} (${j.type}, ${j.location})`).join("\n")}\n\nYou can apply right here in the chat. It takes about two minutes, and you can attach your CV.`
      : "We don't have open roles right now, but you're welcome to send your CV for future openings. You can apply right here in the chat.",
    cards: [{ title: "Careers at HCS", text: "Open roles, team perks and how to apply.", href: "/careers", icon: "work" }],
    chips: [
      ...jobOpenings.map((j) => ({ label: `Apply: ${j.title}`, value: `apply:${j.title}` })),
      { label: "Send my CV (general)", value: `apply:${GENERAL_APPLICATION}` },
      { label: "Life at HCS", value: "perks" },
      menuChip,
    ],
  },
];

const perksAnswer = (): BotMessage[] => [
  {
    text: `Why people join HCS:\n${careerPerks.map((p) => `•  ${p.title}: ${p.description}`).join("\n")}`,
    chips: [{ label: "Apply now", value: "apply" }, { label: "Open roles", value: "careers" }, menuChip],
  },
];

const aboutAnswer = (): BotMessage[] => [
  {
    text: `${siteConfig.name}: ${siteConfig.tagline}.\n\n${siteConfig.description}`,
    cards: [{ title: "About Hometech", text: "Our story and what we stand for.", href: "/about", icon: "info" }],
    chips: [{ label: "Our services", value: "services" }, { label: "Who we work with", value: "clients" }, menuChip],
  },
];

const clientsAnswer = (): BotMessage[] => [
  {
    text: `We're trusted by leading builders, developers and material brands, including:\n${trustedBrands.map((b) => `•  ${titleCase(b.toLowerCase())}`).join("\n")}`,
    chips: [{ label: "What clients say", value: "testimonials" }, quoteChip, menuChip],
  },
];

const socialAnswer = (): BotMessage[] => [
  {
    text: "Follow Hometech for home-building tips, project updates and launches:",
    links: footerLinks.social.map((s) => ({ label: s.label, href: s.href, icon: s.icon === "whatsapp" ? "whatsapp" : "arrow" })),
    chips: [{ label: "Our YouTube videos", value: "youtube" }, menuChip],
  },
];
const humanAnswer = (): BotMessage[] => [
  {
    text: `Of course. ${officeStatus().text} You can reach a specialist directly:`,
    links: contactLinks.slice(0, 2),
    chips: [{ label: "Request a callback instead", value: "quote" }, menuChip],
  },
];

const processAnswer = (): BotMessage[] => [
  {
    text: `We work in four simple steps:\n${workSteps.map((s, i) => `${i + 1}.  ${s.title}: ${s.description}`).join("\n")}`,
    chips: [{ label: "Start with a consultation", value: "quote" }, menuChip],
  },
];

const experienceAnswer = (): BotMessage[] => [
  {
    text: `${heroStats.map((s) => `${s.value}${s.suffix ?? ""} ${s.label.toLowerCase()}`).join(", ")}. We work as one B2B partner for products, services, marketing and digital, so builders deal with fewer vendors.`,
    chips: [{ label: "What clients say", value: "testimonials" }, { label: "Our services", value: "services" }, menuChip],
  },
];

const testimonialsAnswer = (): BotMessage[] => [
  {
    text: testimonials.map((t) => `${t.quote}\n— ${t.name}, ${t.role}`).join("\n\n"),
    chips: [{ label: "Request a quote", value: "quote" }, menuChip],
  },
];

const deliveryAnswer = (): BotMessage[] => [
  {
    text: "Yes. For project orders we coordinate on-site delivery scheduling, so materials arrive floor by floor as your site needs them. Coverage and timelines depend on your site location and order size, and our team confirms both in your quote.",
    chips: [{ label: "Get a delivery quote", value: "quote:Home Related Products / Trading" }, menuChip],
  },
];

const retailAnswer = (): BotMessage[] => [
  {
    text: "Hometech works mainly with builders, developers and contractors on project volumes. If you're building your own home, share your requirement and our team will let you know how we can help.",
    chips: [{ label: "Share my requirement", value: "quote" }, { label: "Home tips on YouTube", value: "youtube" }, menuChip],
  },
];

const brandsAnswer = (): BotMessage[] => [
  {
    text: "We offer brand-authorised supply from established manufacturers. The exact brands depend on the category, your specification and budget, so our team recommends options in your quote.",
    chips: [{ label: "Request brand options", value: "quote:Home Related Products / Trading" }, { label: "Product categories", value: "products" }, menuChip],
  },
];

const warrantyAnswer = (): BotMessage[] => [
  {
    text: "Products come with the manufacturer's warranty. For sanitaryware and fittings we handle warranty claims for you, so you don't have to chase the brand. Our team can confirm terms for specific products.",
    chips: [{ label: "Ask about a product", value: "products" }, menuChip],
  },
];

const paymentAnswer = (): BotMessage[] => [
  {
    text: "Payment terms, invoicing and credit are agreed per project. Our team sets these out clearly in your quote.",
    chips: [quoteChip, { label: "Talk to a person", value: "human" }, menuChip],
  },
];

const constructionAnswer = (): BotMessage[] => [
  {
    text: "Our focus is supporting builders and developers with products, professional services (MEP consulting, interior fit-out, procurement), marketing and digital. If you have a construction requirement, share the details and our team will advise how we can help.",
    chips: [{ label: "Share my requirement", value: "quote" }, { label: "Our services", value: "services" }, menuChip],
  },
];

const youtubeAnswer = (): BotMessage[] => [
  {
    text: "Our Hometech Malayalam YouTube channel shares practical home-building tips. Some of the most watched:",
    cards: videos.slice(0, 3).map(videoCard),
    links: [{ label: "Visit our channel", href: siteConfig.youtube, icon: "arrow" }],
    chips: [menuChip],
  },
];

const botAnswer = (): BotMessage[] => [
  {
    text: "I'm the HCS Concierge, Hometech's automated assistant. I can answer common questions and take quote requests. For anything detailed, I'll connect you with a member of our team.",
    chips: [{ label: "Talk to a person", value: "human" }, menuChip],
  },
];

/* ------------------------------------------------------------------ */
/* YouTube video search                                                */
/* ------------------------------------------------------------------ */

const genericVideoWords = new Set(
  "home house how make beautiful budget low cost things take care while ideas design designing kerala modern best follow lowest fast simple trick easy way all new ways tips tip".split(" "),
);

const videoIndex = videos.map((v) => ({
  video: v,
  words: tokenize(normalize(`${v.title} ${v.category}`)).filter((w) => !genericVideoWords.has(w)),
}));

function videoCard(v: (typeof videos)[number]): ChatCard {
  return {
    title: v.shortTitle,
    text: `${v.duration} · ${formatViews(v.views)}`,
    href: `https://www.youtube.com/watch?v=${v.youtubeId}`,
    image: v.thumbnail,
    external: true,
  };
}

function searchVideos(tokens: string[]) {
  return videoIndex
    .map(({ video, words }) => {
      let score = 0;
      for (const t of tokens) {
        if (genericVideoWords.has(t)) continue;
        let best = 0;
        for (const w of words) best = Math.max(best, wordMatch(t, w));
        score += best * 2.5;
      }
      return { video, score };
    })
    .filter((r) => r.score >= 2)
    .sort((a, b) => b.score - a.score || b.video.views - a.video.views);
}

/* ------------------------------------------------------------------ */
/* Topics                                                              */
/* ------------------------------------------------------------------ */

type Topic = {
  id: string;
  label: string;
  keywords: string[];
  answer: () => BotMessage[];
  /** What "yes" means after this answer */
  next?: string;
};

const productKeywords: Record<string, string[]> = {
  "tiles-flooring": ["tile", "tiles", "flooring", "floor", "vitrified", "porcelain", "ceramic", "granite", "marble", "stone", "kota", "slab"],
  "sanitary-plumbing": ["sanitary", "sanitaryware", "plumbing", "plumber", "tap", "faucet", "pipe", "bathroom fittings", "cp fittings"],
  "architectural-lighting": ["light", "lights", "lighting", "lamp", "led", "chandelier", "facade", "fixture", "spotlight"],
  "paints-fittings": ["paint", "paints", "painting", "primer", "putty", "emulsion", "colour", "color", "hardware", "handle", "hinge", "door hardware"],
  "smart-home": ["smart", "automation", "cctv", "camera", "access control", "door phone", "video door", "lock", "security", "intercom"],
  "structural-materials": ["steel", "tmt", "cement", "block", "blocks", "brick", "aac", "waterproofing", "concrete", "structural", "boq"],
  "mosquito-nets": ["mosquito", "mosquito net", "mosquito nets", "insect", "insect screen", "fly screen", "net", "nets", "mesh", "window screen"],
  "kitchen-accessories": ["kitchen", "modular kitchen", "kitchen accessories", "basket", "cutlery", "drawer", "pull out", "pull-out", "sink", "carousel", "tall unit"],
  "bathroom-accessories": ["bathroom accessories", "towel", "towel ring", "towel rack", "tumbler", "soap dish", "glass shelf", "toilet roll", "brush holder"],
  "basin-area": ["basin", "washbasin", "wash basin", "basin tap", "waste coupling", "angle valve", "connection tube", "mirror", "led mirror"],
  "wc-area": ["toilet", "commode", "closet", "wc", "ewc", "wall hung", "wall-hung", "cistern", "flush", "flush plate", "health faucet", "stop cock"],
  "solar": ["solar", "solar panel", "solar panels", "pv", "rooftop solar", "inverter", "battery", "net metering", "solar water heater", "water heater", "renewable"],
  "shower-area": ["shower", "rain shower", "overhead shower", "hand shower", "diverter", "shower arm", "bath spout", "spout", "flexible tube"],
};

const topics: Topic[] = [
  { id: "greet", label: "Hello", keywords: ["hi", "hello", "hey", "hai", "namaste", "good morning", "good afternoon", "good evening", "greetings"], answer: () => [{ text: pick(["Hello! How may I assist you today?", "Hello, and welcome. What can I help you with today?", "Hi there! What are you looking for today?"]), chips: mainMenu }] },
  { id: "thanks", label: "Thanks", keywords: ["thanks", "thank you", "great", "perfect", "awesome", "helpful", "appreciate"], answer: () => [{ text: pick(["You're most welcome. Is there anything else I can help you with?", "Happy to help. Anything else you'd like to know?", "My pleasure. Let me know if there's anything else."]), chips: [menuChip] }] },
  { id: "bye", label: "Goodbye", keywords: ["bye", "goodbye", "see you", "good night"], answer: () => [{ text: "Thank you for visiting Hometech. We look forward to working with you." }] },
  { id: "bot", label: "About this assistant", keywords: ["bot", "robot", "chatbot", "are you human", "are you real", "who are you", "your name"], answer: botAnswer },
  { id: "quote", label: "Request a quote", keywords: ["quote", "quotation", "enquiry", "enquire", "inquiry", "callback", "call back", "call me", "consult", "consultation", "meeting", "appointment", "estimate", "proposal", "contact me"], answer: () => [] },
  { id: "human", label: "Talk to a person", keywords: ["whatsapp", "agent", "human", "person", "representative", "executive", "staff", "talk to", "speak to", "speak with", "manager", "someone", "real person"], answer: humanAnswer },
  { id: "apply", label: "Apply for a job", keywords: ["apply", "applying", "application", "apply now", "job application", "apply for job", "apply for a job", "send cv", "send my cv", "send resume", "send my resume", "submit cv", "submit resume", "upload cv", "upload resume", "attach cv"], answer: () => [] },
  { id: "perks", label: "Life at HCS", keywords: ["perks", "benefits", "work culture", "culture", "why join", "growth", "mentor", "training"], answer: perksAnswer, next: "apply" },
  { id: "about", label: "About us", keywords: ["about us", "about your company", "company history", "our story", "who are hometech", "company profile", "values", "mission", "vision", "history", "founded"], answer: aboutAnswer },
  { id: "clients", label: "Who we work with", keywords: ["clients", "client list", "trusted by", "who do you work with", "worked with", "builders you work with", "your clients", "afra", "apco", "faber", "franke", "frankee", "hindware", "phifer"], answer: clientsAnswer },
  { id: "social", label: "Social media", keywords: ["instagram page", "your instagram", "facebook page", "your facebook", "follow you", "social media pages", "whatsapp channel", "social links"], answer: socialAnswer },
  { id: "careers", label: "Careers", keywords: ["job", "jobs", "career", "careers", "hiring", "vacancy", "vacancies", "openings", "intern", "internship", "resume", "cv", "recruitment", "salary", "join your team"], answer: careersAnswer },
  { id: "products", label: "Products", keywords: ["product", "products", "material", "materials", "supply", "supplier", "trading", "wholesale", "bulk", "catalog", "catalogue", "range", "sell", "items", "stock"], answer: productsAnswer },
  { id: "price", label: "Pricing", keywords: ["price", "pricing", "rate", "cost", "how much", "expensive", "cheap", "discount", "offer price", "price list", "rates"], answer: priceAnswer, next: "quote" },
  ...products.map((p) => ({ id: `product:${p.id}`, label: p.name, keywords: productKeywords[p.id] ?? [], answer: () => productAnswer(p), next: `price:${p.id}` })),
  { id: "contact", label: "Contact & location", keywords: ["address", "location", "office", "where", "located", "directions", "map", "visit", "contact", "phone number", "mobile number", "email", "mail", "reach you"], answer: contactAnswer },
  { id: "hours", label: "Business hours", keywords: ["hours", "timing", "timings", "closed", "open now", "are you open", "open today", "opening time", "working hours", "sunday", "holiday", "what time"], answer: hoursAnswer },
  { id: "services", label: "Our services", keywords: ["service", "services", "offer", "offerings", "what do you do", "solutions", "about you", "about hometech", "about company", "your company", "hometech", "hcs", "what you do"], answer: servicesAnswer, next: "quote" },
  { id: "professional", label: "Professional services", keywords: ["mep", "consulting", "consultant", "interior", "interiors", "fitout", "fit out", "procurement", "technical", "engineering", "electrical"], answer: professionalAnswer, next: "quote:Home Related Professional Services" },
  { id: "realestate", label: "Real estate marketing", keywords: ["real estate", "realestate", "property", "properties", "launch", "booking", "bookings", "site visits", "leads", "~flat", "~flats", "~apartment", "~apartments", "~villa", "~villas", "~units", "project marketing", "sell units"], answer: realEstateAnswer, next: "quote:Real Estate Marketing" },
  { id: "digital", label: "Websites & digital", keywords: ["website", "web", "webpage", "seo", "digital", "online", "google", "meta", "facebook", "instagram", "linkedin", "ads", "advertising", "campaign", "social media", "crm", "portal", "marketing", "digital marketing", "web development"], answer: digitalAnswer, next: "quote" },
  { id: "content", label: "Content creation", keywords: ["drone", "reel", "reels", "photography", "photoshoot", "walkthrough", "film", "shoot", "content creation", "videography"], answer: contentAnswer, next: "quote:Content Creation" },
  { id: "youtube", label: "YouTube channel", keywords: ["youtube", "channel", "videos", "subscribe", "home tips", "tips"], answer: youtubeAnswer },
  { id: "partnership", label: "Partnerships", keywords: ["partner", "partners", "partnership", "affiliate", "affiliation", "referral", "collaborate", "collaboration", "collab", "promote", "promotion", "commission", "dealer", "distributor", "dealership"], answer: partnershipAnswer, next: "quote:Promotion / Collaboration / Affiliation" },
  { id: "process", label: "How we work", keywords: ["process", "how do you work", "how it works", "steps", "procedure", "workflow", "approach"], answer: processAnswer, next: "quote" },
  { id: "experience", label: "Our experience", keywords: ["experience", "how many", "projects done", "your projects", "trusted", "track record", "portfolio", "years"], answer: experienceAnswer },
  { id: "testimonials", label: "Client reviews", keywords: ["review", "reviews", "testimonial", "testimonials", "feedback", "rating", "what clients say"], answer: testimonialsAnswer },
  { id: "delivery", label: "Delivery", keywords: ["deliver", "delivery", "deliveries", "shipping", "transport", "logistics", "do you deliver", "dispatch"], answer: deliveryAnswer, next: "quote:Home Related Products / Trading" },
  { id: "retail", label: "Orders for one home", keywords: ["minimum", "moq", "small order", "retail", "individual", "my house", "own house", "homeowner", "single house", "my home", "small quantity"], answer: retailAnswer, next: "quote" },
  { id: "brands", label: "Brands", keywords: ["brand", "brands", "manufacturer", "manufacturers", "which brand", "company products"], answer: brandsAnswer },
  { id: "warranty", label: "Warranty", keywords: ["warranty", "guarantee", "replacement", "defect", "damaged", "return", "returns"], answer: warrantyAnswer },
  { id: "payment", label: "Payment terms", keywords: ["payment", "pay", "credit", "gst", "invoice", "emi", "terms", "advance", "bill"], answer: paymentAnswer, next: "quote" },
  { id: "construction", label: "Construction", keywords: ["build", "construct", "construction", "build my house", "contractor", "house construction", "builder for"], answer: constructionAnswer, next: "quote" },
];

const topicById = new Map(topics.map((t) => [t.id, t]));

/** Which enquiry service a topic belongs to, for "I want a quote for …" */
const quoteServiceFor: Record<string, string> = {
  realestate: "Real Estate Marketing",
  digital: "Digital Marketing",
  content: "Content Creation",
  professional: "Home Related Professional Services",
  partnership: "Promotion / Collaboration / Affiliation",
  products: "Home Related Products / Trading",
  delivery: "Home Related Products / Trading",
};

/* ------------------------------------------------------------------ */
/* Quote flow                                                          */
/* ------------------------------------------------------------------ */

const firstName = (name?: string) => name?.trim().split(/\s+/)[0] ?? "";
const titleCase = (s: string) => s.replace(/\b\w/g, (c) => c.toUpperCase());

const prompts: Record<LeadStep, (d: Partial<Enquiry>) => BotMessage> = {
  service: () => ({
    text: "Certainly. Which area can we help you with?",
    chips: [...serviceOptions.map((s) => ({ label: s, value: `service:${s}` })), cancelChip],
  }),
  name: () => ({ text: "May I have your full name?", chips: [cancelChip] }),
  company: (d) => ({
    text: `Thank you, ${firstName(d.name)}. Which company or firm do you represent?`,
    chips: [cancelChip],
  }),
  phone: () => ({ text: "What is the best phone number to reach you on?", chips: [cancelChip] }),
  email: () => ({ text: "And your business email address?", chips: [cancelChip] }),
  message: () => ({
    text: "Finally, is there anything we should know, such as project location, volumes or timelines? You may also skip this.",
    chips: [{ label: "Skip", value: "skip" }, cancelChip],
  }),
};

const order: LeadStep[] = ["service", "name", "company", "phone", "email", "message"];
const nextStep = (d: Partial<Enquiry>) => order.find((step) => d[step] === undefined);

function startQuote(data: Partial<Enquiry> = {}, topic = data.service, note?: string): BotReply {
  const step = nextStep(data) ?? "name";
  const intro: BotMessage[] = topic
    ? [{ text: `Certainly, I'll arrange a quote for ${topic}. It takes less than a minute.` }]
    : [];
  return { messages: [...intro, prompts[step](data)], state: { lead: { step, data, note } } };
}

const looksLikeQuestion = (text: string) =>
  /\?\s*$/.test(text) || /^(what|where|when|why|how|which|who|can|could|do|does|is|are|will|would)\b/i.test(text.trim());

function continueQuote(text: string, value: string | undefined, lead: NonNullable<ChatState["lead"]>): BotReply {
  const { step, note } = lead;
  const data = { ...lead.data };
  const input = text.trim();
  const retry = (msg: string): BotReply => ({
    messages: [{ text: msg, chips: [cancelChip] }],
    state: { lead: { step, data, note } },
  });

  // A question in the middle of the form: answer it, then carry on
  if (!value && step !== "message" && looksLikeQuestion(input)) {
    const match = bestTopic(input);
    if (match && match.topic.id !== "quote") {
      return {
        messages: [...match.topic.answer().map((m) => ({ ...m, chips: undefined })), { ...prompts[step](data), text: `To continue your request: ${prompts[step](data).text}` }],
        state: { lead: { step, data, note } },
      };
    }
  }

  switch (step) {
    case "service": {
      if (value?.startsWith("service:")) {
        data.service = value.slice("service:".length);
      } else {
        const n = normalize(input);
        const ranked = serviceOptions
          .map((s) => ({ s, score: scoreKeywords(n, tokenize(normalize(s))) }))
          .sort((a, b) => b.score - a.score);
        data.service = ranked[0].score >= 2 ? ranked[0].s : input;
      }
      break;
    }
    case "name": {
      const name = input.replace(/^(hi|hello)?[\s,]*(my name is|my name|name is|i am|i'm|im|this is|it's|its|name)\s*[:\-]?\s*/i, "").trim();
      if (name.length < 2 || /\d/.test(name)) return retry("Please enter your full name.");
      data.name = titleCase(name);
      break;
    }
    case "company": {
      const company = input.replace(/^(my |our )?(company( name)? is|firm is|i work (at|for|with)|we are|i'm from|im from|from|at|it's|its)\s*[:\-]?\s*/i, "").trim();
      if (company.length < 2) return retry("Please enter your company or firm name.");
      data.company = company;
      break;
    }
    case "phone": {
      const found = input.match(PHONE_RE)?.[1] ?? input;
      const digits = found.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15)
        return retry("That doesn't look like a complete phone number. Please include the full number, e.g. +91 98765 43210.");
      data.phone = found.trim();
      break;
    }
    case "email": {
      const found = input.match(EMAIL_RE)?.[0] ?? input;
      if (!isEmail(found)) return retry("Please enter a valid email address, e.g. name@company.com.");
      data.email = found;
      break;
    }
    case "message":
      data.message = value === "skip" ? "" : input;
      break;
  }

  const next = nextStep(data);
  if (next) return { messages: [prompts[next](data)], state: { lead: { step: next, data, note } } };

  const enquiry: Enquiry = {
    name: data.name ?? "",
    company: data.company ?? "",
    phone: data.phone ?? "",
    email: data.email ?? "",
    service: data.service ?? serviceOptions[0],
    message: [note, data.message, "(Sent from the website chat assistant)"].filter(Boolean).join("\n\n"),
  };
  return {
    messages: [
      {
        text: `Thank you, ${firstName(enquiry.name)}. Here is a summary of your enquiry:\n\nService: ${enquiry.service}\nName: ${enquiry.name}\nCompany: ${enquiry.company}\nPhone: ${enquiry.phone}\nEmail: ${enquiry.email}${data.message ? `\nDetails: ${data.message}` : ""}`,
      },
    ],
    state: initialChatState,
    submit: enquiry,
  };
}

/* ------------------------------------------------------------------ */
/* Job application flow                                                */
/* ------------------------------------------------------------------ */

const roleOptions = () => [...jobOpenings.map((j) => j.title), GENERAL_APPLICATION];
const skipChip: ChatChip = { label: "Skip", value: "skip" };
const cancelApplyChip: ChatChip = { label: "Cancel application", value: "cancel", tone: "muted" };

const applyPrompts: Record<ApplyStep, (d: ApplyData) => BotMessage> = {
  role: () => ({
    text: "Which position are you applying for?",
    chips: [...roleOptions().map((r) => ({ label: r, value: `role:${r}` })), cancelApplyChip],
  }),
  name: () => ({ text: "May I have your full name?", chips: [cancelApplyChip] }),
  email: (d) => ({ text: `Thank you, ${firstName(d.name)}. What is your email address?`, chips: [cancelApplyChip] }),
  phone: () => ({ text: "And your phone number?", chips: [cancelApplyChip] }),
  location: () => ({ text: "Which city are you based in? You may skip this.", chips: [skipChip, cancelApplyChip] }),
  experience: () => ({
    text: "How much work experience do you have?",
    chips: [...experienceOptions.map((e) => ({ label: e, value: `exp:${e}` })), cancelApplyChip],
  }),
  linkedin: () => ({
    text: "Do you have a LinkedIn or portfolio link? Paste it here, or skip.",
    chips: [skipChip, cancelApplyChip],
  }),
  message: () => ({
    text: "Anything you'd like us to know about you, such as skills or notice period? You may skip this.",
    chips: [skipChip, cancelApplyChip],
  }),
  cv: () => ({
    text: "Please attach your CV: a PDF, DOC or DOCX file, up to 5 MB.",
    chips: [{ label: "📎 Attach CV", value: UPLOAD_CV }, cancelApplyChip],
  }),
  consent: (d) => ({
    text: `Here is your application:\n\nPosition: ${d.role}\nName: ${d.name}\nEmail: ${d.email}\nPhone: ${d.phone}${d.location ? `\nLocation: ${d.location}` : ""}\nExperience: ${d.experience}${d.linkedin ? `\nLink: ${d.linkedin}` : ""}\nCV: ${d.cv}\n\nDo you agree to Hometech storing these details and your CV to process your application?`,
    chips: [{ label: "I agree, send application", value: "consent:yes" }, cancelApplyChip],
  }),
};

const applyOrder: ApplyStep[] = ["role", "name", "email", "phone", "location", "experience", "linkedin", "message", "cv", "consent"];
const nextApplyStep = (d: ApplyData) => applyOrder.find((step) => d[step] === undefined);

function startApply(role?: string): BotReply {
  const data: ApplyData = role ? { role } : {};
  const step = nextApplyStep(data)!;
  const intro = role
    ? role === GENERAL_APPLICATION
      ? "Great, I'll take your details for future openings. It takes about two minutes."
      : `Great, let's apply for ${role}. It takes about two minutes.`
    : "Great, I can take your job application right here. It takes about two minutes.";
  return { messages: [{ text: intro }, applyPrompts[step](data)], state: { lead: null, apply: { step, data } } };
}

/** "sales" → "B2B Sales Executive"; anything unclear stays unmatched */
function matchRole(input: string) {
  const n = normalize(input);
  if (/\b(general|any|other|future)\b/.test(n)) return GENERAL_APPLICATION;
  const ranked = roleOptions()
    .map((r) => ({ r, score: scoreKeywords(n, tokenize(normalize(r)).filter((w) => w.length > 2)) }))
    .sort((a, b) => b.score - a.score);
  return ranked[0]?.score >= 1.5 ? ranked[0].r : undefined;
}

function continueApply(text: string, value: string | undefined, apply: NonNullable<ChatState["apply"]>): BotReply {
  const { step } = apply;
  const data = { ...apply.data };
  const input = text.trim();
  const keep = (messages: BotMessage[]): BotReply => ({ messages, state: { lead: null, apply: { step, data } } });
  const retry = (msg: string) => keep([{ text: msg, chips: applyPrompts[step](data).chips }]);

  // A question in the middle of the application: answer it, then carry on
  const freeText = !["location", "linkedin", "message"].includes(step);
  if (!value && freeText && looksLikeQuestion(input)) {
    const match = bestTopic(input);
    if (match && !["apply", "careers"].includes(match.topic.id)) {
      const prompt = applyPrompts[step](data);
      return keep([...match.topic.answer().map((m) => ({ ...m, chips: undefined })), { ...prompt, text: `To continue your application: ${prompt.text}` }]);
    }
  }

  switch (step) {
    case "role": {
      const role = value?.startsWith("role:") ? value.slice("role:".length) : matchRole(input);
      if (!role) return retry("Please choose one of the positions below.");
      data.role = role;
      break;
    }
    case "name": {
      if (input.length < 2 || /\d/.test(input)) return retry("Please enter your full name.");
      data.name = titleCase(input.replace(/^(my name is|i am|i'm|this is)\s+/i, ""));
      break;
    }
    case "email": {
      const found = input.match(EMAIL_RE)?.[0] ?? input;
      if (!isEmail(found)) return retry("Please enter a valid email address, e.g. name@gmail.com.");
      data.email = found;
      break;
    }
    case "phone": {
      const found = input.match(PHONE_RE)?.[1] ?? input;
      const digits = found.replace(/\D/g, "");
      if (digits.length < 7 || digits.length > 15)
        return retry("That doesn't look like a complete phone number. Please include the full number, e.g. +91 98765 43210.");
      data.phone = found.trim();
      break;
    }
    case "location":
      data.location = value === "skip" ? "" : input;
      break;
    case "experience": {
      const n = normalize(input);
      const option = value?.startsWith("exp:")
        ? value.slice("exp:".length)
        : experienceOptions.find((o) => normalize(o) === n);
      if (!option) return retry("Please choose one of the options below.");
      data.experience = option;
      break;
    }
    case "linkedin": {
      if (value === "skip") {
        data.linkedin = "";
        break;
      }
      const url = /^https?:\/\//i.test(input) ? input : `https://${input}`;
      if (/\s/.test(input) || !/^https?:\/\/[\w-]+(\.[\w-]+)+(\/\S*)?$/i.test(url))
        return retry("That doesn't look like a link. Paste a full link like linkedin.com/in/yourname, or skip.");
      data.linkedin = url;
      break;
    }
    case "message":
      data.message = value === "skip" ? "" : input;
      break;
    case "cv":
      if (value !== "cv:attached") return retry("Please tap \"Attach CV\" below to choose your CV file.");
      data.cv = input.replace(/^📎\s*/, "");
      break;
    case "consent":
      if (value !== "consent:yes" && !yesRe.test(normalize(input)))
        return retry("To send your application, please tap \"I agree, send application\", or cancel.");
      data.consent = true;
      break;
  }

  const next = nextApplyStep(data);
  if (next) return { messages: [applyPrompts[next](data)], state: { lead: null, apply: { step: next, data } } };

  const application: Application = {
    role: data.role ?? GENERAL_APPLICATION,
    name: data.name ?? "",
    email: data.email ?? "",
    phone: data.phone ?? "",
    location: data.location ?? "",
    experience: data.experience ?? "",
    linkedin: data.linkedin ?? "",
    message: [data.message, "(Sent from the website chat assistant)"].filter(Boolean).join("\n\n"),
  };
  return {
    messages: [{ text: `Thank you, ${firstName(application.name)}. Sending your application now…` }],
    state: initialChatState,
    apply: application,
  };
}

/* ------------------------------------------------------------------ */
/* Understanding free text                                             */
/* ------------------------------------------------------------------ */

type Ranked = { topic: Topic; score: number };

function rankTopics(text: string): Ranked[] {
  const n = normalize(text);
  return topics
    .map((topic) => ({ topic, score: scoreKeywords(n, topic.keywords) }))
    .filter((r) => r.score > 0)
    .sort((a, b) => b.score - a.score);
}

function bestTopic(text: string): Ranked | undefined {
  const [top] = rankTopics(text);
  return top && top.score >= 2 ? top : undefined;
}

const yesRe = /^(yes|yeah|yep|yup|sure|ok|okay|okey|k|fine|go ahead|please|proceed|do it|alright|of course|why not)\b/;
const noRe = /^(no|nope|nah|not now|later|no thanks|not really|never mind|nevermind)\b/;
const moreRe = /^(more|tell me more|details|more details|explain|elaborate|go on)\b/;

const hasPriceWords = (n: string) => /\b(price|pricing|rate|cost|how much|quote|quotation|rates)\b/.test(n);

function understand(text: string, state: ChatState): BotReply {
  const n = normalize(text);
  const tokens = tokenize(n);
  const misses = state.misses ?? 0;
  const done = (messages: BotMessage[], topic?: string, next?: string): BotReply => ({
    messages,
    state: { lead: null, topic, next, misses: 0 },
  });

  // 1. Short follow-ups that only make sense in context
  if (n.split(" ").length <= 4) {
    if (yesRe.test(n) && state.next) return respond(text, state.next, { ...state, next: undefined });
    if (noRe.test(n)) {
      return done([{ text: "No problem at all. Is there anything else I can help you with?", chips: mainMenu }]);
    }
    if (moreRe.test(n) && state.topic && topicById.has(state.topic)) {
      const t = topicById.get(state.topic)!;
      return done(t.answer(), t.id, t.next);
    }
  }

  // 2. Contact details typed straight into the chat → callback request
  const phone = text.match(PHONE_RE)?.[1];
  const email = text.match(EMAIL_RE)?.[0];
  if ((phone && phone.replace(/\D/g, "").length >= 10) || (email && isEmail(email))) {
    const data: Partial<Enquiry> = {};
    if (phone) data.phone = phone.trim();
    if (email) data.email = email;
    const reply = startQuote(data);
    reply.messages.unshift({ text: "Thank you, I've noted your contact details. Let me take a few more details so the right specialist calls you back." });
    return reply;
  }

  // 3. Score every topic and the video library
  const ranked = rankTopics(text);
  const videoHits = searchVideos(tokens);
  const top = ranked[0];
  const second = ranked[1];

  // Home-improvement question ("how to fix damp walls") that our videos answer better than any topic.
  // Plain buying questions ("do you sell tiles") stay with the product.
  const topScore = top?.score ?? 0;
  const howTo = /\b(how to|how do i|how can i|fix|repair|problem|issue|leak|leaking|damp|dampness|crack|cracks|peel|peeling|moisture|tips|idea|ideas|video|videos|heat|hot|cool|design|designing|diy)\b/.test(n);
  if (videoHits.length && ((howTo && videoHits[0].score >= topScore) || videoHits[0].score >= topScore + 2)) {
    const related = top && top.score >= 2 && top.topic.id.startsWith("product:") ? top.topic : undefined;
    return done(
      [
        {
          text: pick(["Good question. We've covered that on our Hometech YouTube channel:", "Our team has a video on exactly that:", "This video from our YouTube channel should help:"]),
          cards: videoHits.slice(0, 2).map((h) => videoCard(h.video)),
        },
        {
          text: related
            ? `We also supply ${related.label.toLowerCase()} for projects. Would you like details?`
            : "Would you like one of our specialists to advise on your project?",
          chips: [
            related ? { label: `About ${related.label}`, value: related.id } : { label: "Talk to a specialist", value: "quote" },
            { label: "More videos", value: "youtube" },
            menuChip,
          ],
        },
      ],
      related?.id ?? "youtube",
      related?.id ?? "quote",
    );
  }

  // "tyles price" / "sanitry rate": a misspelt product plus a price word
  const typoProduct = ranked.find((r) => r.score >= 1.5 && r.topic.id.startsWith("product:"));
  if (typoProduct && hasPriceWords(n) && !/\b(quote|quotation)\b/.test(n)) {
    const p = products.find((x) => `product:${x.id}` === typoProduct.topic.id)!;
    return done(productPriceAnswer(p), typoProduct.topic.id, `price:${p.id}`);
  }

  if (top && top.score >= 2) {
    const productHit = ranked.find((r) => r.score >= 1.5 && r.topic.id.startsWith("product:"));
    // A named product beats the general "products" answer ("do you sell tiles")
    const t = top.topic.id === "products" && productHit && productHit.score >= top.score ? productHit.topic : top.topic;
    const productOf = (id: string) => products.find((x) => `product:${x.id}` === id)!;

    // "Quote for tiles" → straight into a pricing request for that product
    if (t.id === "quote" && productHit) {
      const p = productOf(productHit.topic.id);
      return respond(text, `price:${p.id}`, state);
    }
    // "I want to apply for the sales job" / "send my CV" → start the application
    if (t.id === "apply" || (t.id === "careers" && /\b(apply|applying|application)\b/.test(n))) {
      const role = matchRole(text.replace(/\b(apply|applying|application|job|jobs|for|the|a|post|position|role|cv|resume|send|my)\b/gi, ""));
      return startApply(role === GENERAL_APPLICATION ? undefined : role);
    }
    // "Quote for a website" → quote with the service already chosen
    if (t.id === "quote") {
      const service = /\b(web|website|site|portal|webpage)\b/.test(n)
        ? "Web Development"
        : ranked.map((r) => quoteServiceFor[r.topic.id]).find(Boolean);
      return service ? startQuote({ service }) : startQuote();
    }
    // "Price of tiles?" / "how much is cement" → product + pricing in one answer
    if (productHit && hasPriceWords(n)) {
      const p = productOf(productHit.topic.id);
      return done(productPriceAnswer(p), productHit.topic.id, `price:${p.id}`);
    }
    // "How much?" right after talking about a product → that product's pricing
    if (t.id === "price" && state.topic?.startsWith("product:")) {
      const p = products.find((x) => `product:${x.id}` === state.topic);
      if (p) return done(productPriceAnswer(p), state.topic, `price:${p.id}`);
    }
    const messages = t.answer();
    // Mention a strong second topic, e.g. "tiles and lighting"
    if (second && second.score >= 2 && second.topic.id !== t.id && !["greet", "thanks", "price"].includes(second.topic.id)) {
      const last = messages[messages.length - 1];
      last.chips = [{ label: second.topic.label, value: second.topic.id }, ...(last.chips ?? []).filter((c) => c.value !== second.topic.id)];
    }
    // Greeting + a question ("hi, do you sell tiles") → answer the question
    if (t.id === "greet" && second && second.score >= 2) return understand(text.replace(/^\W*(hi|hello|hey|hai)\W*/i, ""), state);
    return done(messages, t.id, t.next);
  }

  // 4. Partial match → "Did you mean…?"
  const guesses = ranked.filter((r) => r.score >= 0.9).slice(0, 3);
  if (guesses.length) {
    return {
      messages: [
        {
          text: guesses.length === 1 ? `Did you mean ${guesses[0].topic.label.toLowerCase()}?` : "I want to make sure I help with the right thing. Did you mean one of these?",
          chips: [...guesses.map((g) => ({ label: g.topic.label, value: g.topic.id })), menuChip],
        },
      ],
      state: { lead: null, topic: state.topic, next: guesses.length === 1 ? guesses[0].topic.id : undefined, misses: misses + 1 },
    };
  }

  // 5. Not understood: rephrase, and after two misses offer a person
  if (misses >= 1) {
    return {
      messages: [
        {
          text: `I'm not able to answer that one myself, but our team can. ${officeStatus().open ? "A specialist is available right now." : "Leave a request and we'll respond when the office opens."}`,
          links: [{ label: "Ask on WhatsApp", href: whatsappLink(text.slice(0, 300)), icon: "whatsapp" }],
          chips: [{ label: "Request a callback", value: "quote" }, menuChip],
        },
      ],
      state: { lead: null, topic: state.topic, next: "quote", misses: misses + 1 },
    };
  }
  return {
    messages: [
      {
        text: pick([
          "I didn't fully follow that. Could you rephrase it? For example: \"price of tiles\", \"do you build websites\" or \"where is your office\".",
          "Sorry, I'm not sure I understood. Try asking in a few words, like \"smart home systems\" or \"real estate marketing\", or pick a topic:",
        ]),
        chips: mainMenu,
      },
    ],
    state: { lead: null, topic: state.topic, misses: misses + 1 },
  };
}

/* ------------------------------------------------------------------ */
/* Entry point                                                         */
/* ------------------------------------------------------------------ */

export function respond(text: string, value: string | undefined, state: ChatState): BotReply {
  const done = (messages: BotMessage[], topic?: string, next?: string): BotReply => ({
    messages,
    state: { lead: null, topic, next, misses: 0 },
  });

  if (state.apply) {
    if (value === "cancel" || /^(cancel|stop|exit|quit)$/i.test(text.trim())) {
      return done([{ text: "No problem, I've cancelled your application. Is there anything else I can help with?", chips: mainMenu }]);
    }
    if (!value || value === "skip" || /^(role|exp|cv|consent):/.test(value)) return continueApply(text, value, state.apply);
  }

  if (state.lead) {
    if (value === "cancel" || /^(cancel|stop|exit|quit)$/i.test(text.trim())) {
      return done([{ text: "No problem, I've cancelled that request. Is there anything else I can help with?", chips: mainMenu }]);
    }
    if (!value || value === "skip" || value.startsWith("service:")) return continueQuote(text, value, state.lead);
  }

  if (!value) return understand(text, state);

  // Commands from chips and "yes" follow-ups
  const product = (id: string) => products.find((x) => x.id === id);
  if (value.startsWith("price:")) {
    const p = product(value.slice("price:".length));
    if (!p) return startQuote({ service: serviceOptions[0] });
    return startQuote({ service: serviceOptions[0] }, `${p.name} pricing`, `Requesting B2B wholesale pricing for ${p.name}.`);
  }
  if (value.startsWith("pricefor:")) {
    const p = product(value.slice("pricefor:".length));
    if (p) return done(productPriceAnswer(p), `product:${p.id}`, `price:${p.id}`);
  }
  if (value.startsWith("quote:")) return startQuote({ service: value.slice("quote:".length) });
  if (value === "quote") return startQuote();
  if (value === "apply") return startApply();
  if (value.startsWith("apply:")) return startApply(value.slice("apply:".length));
  if (value === "menu") return done([{ text: "Here's what I can help you with:", chips: mainMenu }]);

  const topic = topicById.get(value);
  if (topic) return done(topic.answer(), topic.id, topic.next);
  return understand(text, state);
}
