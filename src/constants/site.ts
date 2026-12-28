import type { NavLink } from "@/types";
import type { SocialIcon } from "@/components/ui/SocialLinks";

export const siteConfig = {
  name: "Hometech Construction Solutions (HCS)",
  shortName: "HCS",
  tagline: "Powering Builders With Products, Services & Growth",
  description:
    "Hometech supplies home-related products, professional services, marketing and digital solutions to builders and construction companies.",
  phone: "+91 95440 36600",
  phoneHref: "tel:+919544036600",
  whatsapp: "https://wa.me/919544036600",
  email: "partners@hometechhcs.com",
  // No separate careers inbox yet: applications go to the main address
  careersEmail: "partners@hometechhcs.com",
  address:
    "Vallathol Junction, IV/913, near Cochin Suburban Club, Thrikkakara, Mundampalam, Kakkanad, Kochi, Kerala 682021",
  addressShort: "Vallathol Junction, Kakkanad, Kochi",
  plusCode: "28QR+5J Kakkanad, Kerala",
  // Office location, taken from our Google Business listing
  coordinates: { lat: 10.0379236, lng: 76.3416164 },
  mapUrl: "https://share.google/xlXquMKFMxgB4qdba",
  directionsUrl: "https://www.google.com/maps/dir/?api=1&destination=10.0379236,76.3416164",
  mapEmbedUrl: "https://www.google.com/maps?q=10.0379236,76.3416164&z=16&hl=en&output=embed",
  hours: "Mon – Sat: 9:00 AM – 7:00 PM",
  youtube: "https://www.youtube.com/@Hometechmalayalam",
};

export const mainNav: NavLink[] = [
  { label: "Home", href: "/#home" },
  { label: "About", href: "/about" },
  { label: "Services", href: "/#services" },
  { label: "Products", href: "/#products" },
  { label: "Partnerships", href: "/#partnerships" },
  { label: "Real Estate", href: "/#real-estate" },
  { label: "Videos", href: "/#videos" },
  { label: "Careers", href: "/careers" },
  { label: "Contact", href: "/#contact" },
];

export const footerLinks = {
  quick: [
    { label: "Home", href: "/#home" },
    { label: "About", href: "/about" },
    { label: "Services", href: "/#services" },
    { label: "Products", href: "/products" },
    { label: "Partnerships", href: "/#partnerships" },
    { label: "Real Estate", href: "/#real-estate" },
    { label: "Videos", href: "/#videos" },
    { label: "Careers", href: "/careers" },
  ],
  services: [
    // Same destinations as the "What We Do" cards
    { label: "Products & Trading", href: "/#products" },
    // Hidden for now: uncomment to show it in the footer again
    // { label: "Professional Services", href: "/#contact" },
    { label: "Partnerships & Affiliations", href: "/#partnerships" },
    { label: "Real Estate Marketing", href: "/#real-estate" },
    { label: "Web, Digital & Content", href: "/#digital-solutions" },
  ],
  // Official profiles, as linked from our YouTube channel
  social: [
    { label: "YouTube", icon: "youtube", href: "https://www.youtube.com/@Hometechmalayalam" },
    { label: "Instagram", icon: "instagram", href: "https://www.instagram.com/hometechmalayalam/" },
    { label: "Facebook", icon: "facebook", href: "https://www.facebook.com/Hometechmalayalam/" },
    {
      label: "WhatsApp Channel",
      icon: "whatsapp",
      href: "https://whatsapp.com/channel/0029Va5pL239MF8ygSppoZ03",
    },
  ] satisfies { label: string; icon: SocialIcon; href: string }[],
};

export const trustedBrands = [
  "AFRA ENGINEERS",
  "AFRA INDIA",
  "INLAY ARCHITECTS",
  "APCO",
  "FABER",
  "FRANKEE",
  "HINDWARE",
  "PHIFER",
  "HOMWARE",
  "MALIEKAL BUILDWARE",
  "SICHERN ENGINEERING",
  "OPTUNE BUILDERS",
  "NTI PROJECTS",
  "S & J VENTILATION GUARDS",
  "DHAN INFOTECH",
  "CJ CONSTRUCTION",
  "HARITHAKENDRAM",
  "PRO DRAIN",
  "CRAFTHOME INTERIORS",
  "CITRUS",
];
