import type {
  DigitalTab,
  JobOpening,
  Partnership,
  Perk,
  Product,
  Service,
  Stat,
  Step,
  Testimonial,
  Video,
} from "@/types";
import { images } from "./images";

export const heroStats: Stat[] = [
  { value: 500, suffix: "+", label: "Projects Supported", icon: "apartment" },
  { value: 100, suffix: "+", label: "Builder Partners", icon: "handshake" },
  { value: 7, label: "Core Services", icon: "layers" },
];

export const services: Service[] = [
  {
    title: "Home Related Products / Trading",
    description:
      "Direct bulk sourcing of tiles, sanitaryware, lighting, paints, and architectural fittings for project sites.",
    icon: "inventory_2",
    href: "/#products",
  },
  {
    title: "Home Related Professional Services",
    description:
      "Specialized MEP consulting, interior fit-out teams, and technical procurement support for contractors.",
    icon: "engineering",
    href: "/#contact",
  },
  {
    title: "Promotion / Collaboration / Affiliation",
    description:
      "Co-marketing campaigns, builder referral networks, and manufacturer affiliation programs.",
    icon: "handshake",
    href: "/#partnerships",
  },
  {
    title: "Real Estate Marketing",
    description:
      "Full-funnel project launch campaigns engineered to drive qualified site visits and unit bookings.",
    icon: "real_estate_agent",
    href: "/#real-estate",
  },
  {
    title: "Web Development",
    description:
      "High-converting developer websites, interactive floor-plan portals, and CRM lead capture systems.",
    icon: "code",
    href: "/#digital-solutions",
    tab: "web",
  },
  {
    title: "Digital Marketing",
    description:
      "Performance search, Meta, and LinkedIn ad campaigns tailored for builders and commercial developers.",
    icon: "campaign",
    href: "/#digital-solutions",
    tab: "marketing",
  },
  {
    title: "Content Creation",
    description:
      "Drone site reels, architectural walkthrough films, and B2B social media production for developers.",
    icon: "videocam",
    href: "/#videos",
  },
];

// The contact form's <select> uses the same list
export const serviceOptions = services.map((s) => s.title);

export const products: Product[] = [
  {
    id: "tiles-flooring",
    name: "Tiles & Flooring",
    image: images.tiles,
    summary:
      "Vitrified, porcelain and natural stone flooring sourced in project volumes, with batch-matched shades across every tower.",
    highlights: [
      "Batch-matched lots",
      "Large-format slabs",
      "On-site delivery scheduling",
    ],
  },
  {
    id: "sanitary-plumbing",
    name: "Sanitary & Plumbing",
    image: images.sanitary,
    summary:
      "Sanitaryware, CP fittings and concealed plumbing systems from tier-one brands at wholesale developer pricing.",
    highlights: [
      "Brand-authorised supply",
      "Warranty handled by us",
      "Spec-sheet support",
    ],
  },
  {
    id: "architectural-lighting",
    name: "Architectural Lighting",
    image: images.lighting,
    summary:
      "Facade, landscape and interior lighting packages, planned with your consultants and delivered floor by floor.",
    highlights: [
      "Lighting layouts",
      "Energy-rated fixtures",
      "Facade & landscape",
    ],
  },
  {
    id: "paints-fittings",
    name: "Paints & Fittings",
    image: images.paints,
    summary:
      "Interior and exterior paint systems, door hardware and architectural fittings bundled into one purchase order.",
    highlights: ["Colour consultancy", "Bundled POs", "Hardware schedules"],
  },
  {
    id: "smart-home",
    name: "Smart Home Systems",
    image: images.smartHome,
    summary:
      "Pre-wired automation, access control and video door phones packaged for multi-family and villa projects.",
    highlights: [
      "Per-unit packages",
      "Installation teams",
      "Buyer handover kits",
    ],
  },
  {
    id: "structural-materials",
    name: "Structural Materials",
    image: images.structural,
    summary:
      "Steel, cement, blocks and waterproofing supplied against your BOQ with locked pricing schedules.",
    highlights: [
      "Locked price schedules",
      "BOQ-based supply",
      "Quality certificates",
    ],
  },
  {
    id: "mosquito-nets",
    name: "Mosquito Nets & Insect Screens",
    image: images.mosquitoNet,
    summary:
      "Made-to-measure insect screens for windows, doors and balconies, measured and fitted unit by unit across your project.",
    highlights: [
      "Fixed & sliding window screens",
      "Pleated & roller door nets",
      "Magnetic & velcro frames",
      "Fiberglass & SS mesh options",
      "Balcony & ventilator screens",
      "Measure-and-fit service",
    ],
  },
  {
    id: "kitchen-accessories",
    name: "Kitchen Accessories",
    image: images.kitchenAccessories,
    summary:
      "Modular kitchen hardware and fittings, from drawer organisers to sinks and taps, supplied as per-unit kitchen kits.",
    highlights: [
      "Cutlery & plate baskets",
      "Tall units & corner carousels",
      "Soft-close channels & hinges",
      "Kitchen sinks & sink mixers",
      "Wall-mounted rails & racks",
      "Bottle pull-outs & waste bins",
    ],
  },
  {
    id: "bathroom-accessories",
    name: "Bathroom Accessories",
    image: images.bathroomAccessories,
    summary:
      "Chrome and stainless steel bathroom accessories, matched across basin, WC and shower areas in every unit.",
    highlights: [
      "Towel rings & towel racks (600mm)",
      "Tumbler holders (chrome)",
      "Soap dish holders",
      "Corner glass shelves with bracket",
      "Toilet roll holders (SS flap)",
      "WC brush holders",
    ],
  },
  {
    id: "basin-area",
    name: "Basin Area Fittings",
    image: images.basinArea,
    summary:
      "Complete wash-basin packages, with the basin, tap, waste, connections and mirror in one order per bathroom.",
    highlights: [
      "Table-top wash basins",
      "Tall-boy basin taps",
      "Pop-up waste couplings (full / half thread)",
      "450mm braided connection tubes",
      "Angle valves with wall flange",
      "Multicolour touch LED mirrors",
    ],
  },
  {
    id: "wc-area",
    name: "WC & Flush Systems",
    image: images.wcArea,
    summary:
      "Wall-hung WCs with concealed cisterns and flush plates, plus the fittings that finish the WC area.",
    highlights: [
      "Rimless wall-hung EWC with soft-close seat",
      "Slim concealed cistern with mounting frame",
      "Control / flush plates",
      "Health faucets (8mm, 1m hose, wall hook)",
      "Angular stop cocks with wall flange",
    ],
  },
  {
    id: "shower-area",
    name: "Shower Area Fittings",
    image: images.showerArea,
    summary:
      "Rain showers, diverters and hand-shower sets that turn the shower area into a finished, ready-to-hand-over space.",
    highlights: [
      "200mm overhead rain showers (SS)",
      "600mm shower arms with flange",
      "Single-lever high-flow diverters (concealed + exposed kit)",
      "Bath spouts with hand-shower button",
      "100mm hand showers & 1.5m flexible tubes",
      "Premium hand-shower wall brackets",
    ],
  },
  {
    id: "solar",
    name: "Solar Energy Systems",
    image: images.solar,
    summary:
      "Rooftop solar power and solar water heating for villas, apartments and common areas, supplied and installed to suit each project.",
    highlights: [
      "On-grid, off-grid & hybrid rooftop systems",
      "Mono PERC & bifacial solar panels",
      "Solar inverters & battery storage",
      "Solar water heaters",
      "Solar street & garden lights",
      "Mounting structures & net-metering support",
    ],
  },
];

export const partnerships: Partnership[] = [
  {
    title: "Joint Brand Promotion",
    description:
      "Featured placement across Hometech builder showcases, trade events, and developer catalogs.",
    icon: "campaign",
  },
  {
    title: "Co-Marketing Campaigns",
    description:
      "Shared digital lead funnels and architectural product launch spotlights.",
    icon: "hub",
  },
  {
    title: "Referral & Affiliate Programs",
    description:
      "Transparent commission tiers for contractors, architects, and procurement consultants.",
    icon: "payments",
  },
];

export const campaignResults: Stat[] = [
  { value: 14200, suffix: "+", label: "Qualified Leads" },
  { value: 3850, suffix: "+", label: "Site Visits" },
  { value: 640, suffix: "+", label: "Unit Bookings" },
];

export const leadFunnel = [
  { label: "Ad Impressions", value: "1.2M", width: 100 },
  { label: "Verified Inquiries", value: "14.2K", width: 62, gold: true },
  { label: "Scheduled Tours", value: "3,850", width: 34 },
  { label: "Closed Bookings", value: "640", width: 76, filled: true },
];

export const digitalTabs: DigitalTab[] = [
  {
    key: "web",
    label: "Web Dev",
    title: "Builder Portals & Project Websites",
    description:
      "Fast, mobile-ready websites with interactive unit availability, downloadable spec sheets, and instant WhatsApp/CRM lead routing.",
    laptopImage: images.digitalWeb,
    laptopLabel: "Meridian Commercial Portal",
    phoneImage: images.digitalWebMobile,
  },
  {
    key: "marketing",
    label: "Digital Marketing",
    title: "Performance Ad Dashboards & Lead Funnels",
    description:
      "Real-time cost-per-lead tracking across Google Search, Meta, and LinkedIn campaigns engineered for property developers.",
    laptopImage: images.digitalMarketing,
    laptopLabel: "Developer Lead Analytics",
    phoneImage: images.digitalMarketingMobile,
  },
  {
    key: "content",
    label: "Content Creation",
    title: "Site Reels & Architectural Storytelling",
    description:
      "Monthly drone progress reels, model-unit photography, and LinkedIn executive content that build buyer and investor confidence.",
    laptopImage: images.siteAerial,
    laptopLabel: "4K Project Documentary Suite",
    phoneImage: images.digitalContentMobile,
  },
];

export const workSteps: Step[] = [
  {
    title: "Consult",
    description:
      "Audit your project BOQ, material timelines, or developer marketing goals.",
  },
  {
    title: "Plan",
    description:
      "Lock wholesale pricing schedules, affiliate terms, or digital campaign roadmaps.",
  },
  {
    title: "Execute",
    description:
      "Coordinate site deliveries, launch ad funnels, and deploy web & video assets.",
  },
  {
    title: "Support",
    description:
      "Dedicated B2B account management for repeat developments and scaling.",
  },
];

// Our 1 lakh+ view uploads from youtube.com/@Hometechmalayalam (views as of Dec 2026).
// The washbasin video is featured first; the rest are sorted by views.

// Embedding is switched off for these in YouTube Studio, so they can't play on our site.
// Turn on "Allow embedding" for a video (Studio → Details → Show more → License) and remove it here.
const embeddingDisabled = new Set([
  "hGnPy3GxUOI",
  "igNruHrUikk",
  "BRc7-n8GYzg",
  "WXTE618DYIQ",
]);

const yt = (
  youtubeId: string,
  duration: string,
  views: number,
  category: string,
  title: string,
  shortTitle: string,
  thumbnail: "maxresdefault" | "hqdefault" = "maxresdefault",
): Video => ({
  youtubeId,
  duration,
  views,
  category,
  title,
  shortTitle,
  thumbnail: `https://i.ytimg.com/vi/${youtubeId}/${thumbnail}.jpg`,
  embeddable: !embeddingDisabled.has(youtubeId),
});

export const videos: Video[] = [
  yt(
    "BnVO4IiZTJE",
    "8:47",
    282000,
    "Home Tips",
    "Washbasin in the Dining Room — Is It a Headache for You?",
    "Dining Room Washbasin Problems",
  ),
  yt(
    "hGnPy3GxUOI",
    "8:55",
    858000,
    "Interior",
    "How to Interior Design a House on a Low Budget",
    "Low-Budget Interior Design Tips",
  ),
  yt(
    "lmj5JDhxl7s",
    "7:25",
    684000,
    "Repairs",
    "Dampness on Your Walls? Remedies for Wall Peeling",
    "Damp Walls? Here's the Fix",
  ),
  yt(
    "WfSVlbu5AUY",
    "12:23",
    608000,
    "Repairs",
    "Moisture on the Walls of Your House? Understanding Capillary Action",
    "Wall Moisture & Capillary Action",
  ),
  yt(
    "708eBd2S5So",
    "9:39",
    582000,
    "Roofing",
    "Roofing — New Ways to Cut Costs",
    "Modern Roofing That Cuts Costs",
  ),
  yt(
    "W7rQIFck0mk",
    "11:20",
    503000,
    "Landscaping",
    "Natural Paving Stone Laying — Granite for Your Yard",
    "Laying Natural Paving Stone",
  ),
  yt(
    "bUGIVJVbMcI",
    "16:22",
    473000,
    "Home Tour",
    "A 77 sq ft House — Can You Believe It?",
    "A 77 sq ft House!",
  ),
  yt(
    "igNruHrUikk",
    "9:35",
    452000,
    "Painting",
    "Things to Take Care of While Painting Your Home",
    "Home Painting: What to Watch For",
  ),
  yt(
    "fCH44NSk00A",
    "10:11",
    351000,
    "Home Tips",
    "An Easy Way to Reduce the Temperature Inside Your Home",
    "Easy Way to Cool Your Home",
  ),
  yt(
    "PZ6y3IMCKyU",
    "7:08",
    302000,
    "Interior",
    "How to Build a Beautiful Staircase on a Low Budget",
    "Beautiful Staircase on a Budget",
  ),
  yt(
    "GWrcxiMn-Ls",
    "21:54",
    279000,
    "Home Tour",
    "1,300 sq ft Compact Home on 2 Cents of Land — Home Tour",
    "1,300 sq ft Compact Home Tour",
    "hqdefault",
  ),
  yt(
    "cl1ziEsq9_w",
    "7:20",
    277000,
    "Landscaping",
    "How to Make a Beautiful Courtyard for Your Home",
    "Designing a Beautiful Courtyard",
  ),
  yt(
    "9P7jkNg7qrI",
    "30:19",
    273000,
    "Solar & Energy",
    "Solar Truss Roof — Solar Panels with Inverter, Battery & KSEB Subsidy",
    "Solar Truss Roof & KSEB Subsidy",
  ),
  yt(
    "-Ef7KM4fa94",
    "8:07",
    256000,
    "Exterior",
    "Sit-Out Design Ideas for Kerala Homes",
    "Sit-Out Design Ideas",
  ),
  yt(
    "OUlg83OPwlg",
    "7:04",
    241000,
    "Kitchen",
    "Best Practices to Follow While Designing a Kitchen",
    "Kitchen Design Best Practices",
  ),
  yt(
    "xysf73wnbvw",
    "9:36",
    239000,
    "Interior",
    "How to Build a Beautiful Handrail on a Low Budget",
    "Beautiful Handrails on a Budget",
  ),
  yt(
    "BRc7-n8GYzg",
    "6:06",
    218000,
    "Flooring",
    "Things to Take Care of While Flooring",
    "Flooring: What to Watch For",
  ),
  yt(
    "ertWTfKlHqc",
    "21:18",
    218000,
    "Construction",
    "Home Extension — Budget First-Floor Construction in Kerala",
    "Budget First-Floor Extension",
  ),
  yt(
    "k-Zd3XC1Wjw",
    "7:39",
    206000,
    "Doors & Windows",
    "All About Steel Doors",
    "All About Steel Doors",
  ),
  yt(
    "CuqlZU6WtWs",
    "4:13",
    201000,
    "Interior",
    "A Low-Cost Substitute for Wood in Interiors — at Half the Cost",
    "Low-Cost Substitute for Wood",
  ),
  yt(
    "lYRknJFMH1k",
    "9:46",
    187000,
    "Repairs",
    "How to Fix Wall Cracks",
    "How to Fix Wall Cracks",
  ),
  yt(
    "WXTE618DYIQ",
    "5:56",
    183000,
    "Construction",
    "How to Build a Home Fast at the Lowest Cost",
    "Fast, Low-Budget Construction",
  ),
  yt(
    "3LbIqBa2ssA",
    "7:42",
    181000,
    "Construction",
    "Things to Take Care of While Laying the Foundation",
    "Foundation: What to Watch For",
  ),
  yt(
    "cKNnbFQs0hM",
    "12:37",
    164000,
    "Bathroom",
    "How to Make Your Bathroom Beautiful",
    "Making Your Bathroom Beautiful",
  ),
  yt(
    "0w2c5ngLVKU",
    "12:21",
    161000,
    "Interior",
    "How to Make Your Living Room Beautiful",
    "Living Room Makeover Ideas",
  ),
  yt(
    "Xu8yqB5JQ3c",
    "8:21",
    158000,
    "Landscaping",
    "Modern Courtyard Design Ideas — Small Indoor Gardens",
    "Courtyard & Indoor Garden Ideas",
  ),
  yt(
    "sV1O4YMZhAA",
    "8:45",
    155000,
    "Landscaping",
    "Landscaping for ₹15 — Garden, Lawn & Pearl Grass Fixing",
    "Lawn Making for ₹15",
  ),
  yt(
    "IfvpNIW6W5s",
    "11:35",
    141000,
    "Exterior",
    "Gate Design Ideas, Models & Costs in Kerala",
    "Gate Designs & Costs",
  ),
  yt(
    "7VckCJndzpw",
    "9:38",
    141000,
    "Interior",
    "Modern TV Unit Design on a Budget",
    "Modern Budget TV Units",
  ),
  yt(
    "AchKFxrQE3E",
    "9:09",
    135000,
    "Flooring",
    "Stop Tiles from Peeling Off with This Simple Trick",
    "Stop Tiles from Peeling Off",
  ),
];

export const testimonials: Testimonial[] = [
  {
    // TODO: add the speaker's name and company once confirmed
    name: "AFRA ENGINEERS",
    role: "Headquartered in Ernakulam, Kerala",
    quote:
      "“We are a solar company headquartered in the Ernakulam region of Kerala. Previously, we relied on traditional marketing methods such as sales representatives, door-to-door visits, and exhibitions to generate leads. However, converting those leads into actual customers was a major challenge. That's when we came across the Home Tech channel, run by Francis sir, and decided to collaborate on a promotional video. The video was published around 6–7 months ago, and within just one week, we started receiving a remarkable response. We received a large number of genuine enquiries from across Kerala, making it much easier for our sales team to connect with potential customers and convert them into sales. The quality of leads helped us save valuable time and effort while reducing the need for a large sales team. Home Tech has given us an effective way to reach interested customers and improve our sales process. We believe this platform can be a valuable marketing partner for companies looking to generate genuine leads and grow their business.”",
    avatar: images.testimonialSolar,
  },
  {
    name: "Ar. Nisty Mathew",
    role: "Founder, Architecture & Interior Design Firm",
    quote:
      "“I am Architect Nisty Mathew, founder of an architecture and interior design firm. Being featured on the Home Tech channel has been a wonderful experience and has brought me many genuine enquiries. Through my videos and home tours, people have been able to discover my work and connect with me not only for project enquiries but also for consultations, renovation advice, interior design ideas, and home planning guidance. I was introduced to Home Tech early in my career, when I was working as a junior architect, and it has played an important role in giving me valuable exposure. Home Tech is a great platform for young architects and entrepreneurs to showcase their work, build connections, and grow their businesses. The entire team, from Francis sir to everyone working behind the scenes, has always been very supportive and encouraging. I am truly grateful to Home Tech for the opportunities and support. Thank you, Home Tech!”",
    avatar: images.testimonialNistyMathew,
  },
  {
    name: "Vinod Kumar",
    role: "Asiatic Pest Control Services",
    quote:
      "“I am Vinod Kumar, representing Asiatic Pest Control Services. One of our products, the pleated mosquito net, was featured on the Home Tech channel, and it was a great experience for our business. The video helped us reach customers who were genuinely interested in and looking for this particular product. We received a good number of enquiries and successfully converted many of them into business opportunities. As entrepreneurs, we may have several products and services to offer, but reaching the right end customers and communicating the value of our products is often the biggest challenge. Home Tech has excellent reach and provides an effective platform to showcase products, connect with potential customers, and generate genuine leads in a short time. We truly appreciate the support and exposure provided by the Home Tech team. Thank you, Home Tech!”",
    avatar: images.testimonialVinodKumar,
  },
];

export const careerPerks: Perk[] = [
  {
    title: "Real projects, early",
    description:
      "Work on live builder accounts from your first month: site visits, launches and campaigns.",
    icon: "rocket_launch",
  },
  {
    title: "Learn across the trade",
    description:
      "Products, services, marketing and digital under one roof, so you see how a project really runs.",
    icon: "school",
  },
  {
    title: "Grow with the team",
    description:
      "Clear growth paths, regular reviews and mentors who have been on site themselves.",
    icon: "trending_up",
  },
];

// Placeholder roles: replace with the current openings before going live
export const jobOpenings: JobOpening[] = [
  {
    title: "B2B Sales Executive",
    department: "Sales",
    location: "Kakkanad, Kochi",
    type: "Full-time",
    description:
      "Build relationships with builders and contractors and grow our product trading accounts.",
  },
  {
    title: "Site Procurement Coordinator",
    department: "Operations",
    location: "Kakkanad, Kochi",
    type: "Full-time",
    description:
      "Match BOQs to suppliers, track deliveries and keep project sites stocked on schedule.",
  },
  {
    title: "Digital Marketing Specialist",
    department: "Marketing",
    location: "Kakkanad, Kochi",
    type: "Full-time",
    description:
      "Plan and run Meta, Google and LinkedIn campaigns for real estate project launches.",
  },
  {
    title: "Video Editor & Content Creator",
    department: "Content",
    location: "Kakkanad, Kochi",
    type: "Full-time",
    description:
      "Shoot and edit site reels, walkthroughs and videos for our YouTube channel.",
  },
];
