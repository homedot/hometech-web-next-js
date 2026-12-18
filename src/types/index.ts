export type NavLink = {
  label: string;
  href: string;
};

export type Service = {
  title: string;
  description: string;
  icon: string;
  href: string;
  /** Tab to open in the target section, if it has tabs. */
  tab?: DigitalTabKey;
};

export type Product = {
  id: string;
  name: string;
  image: string;
  summary: string;
  highlights: string[];
};

export type Stat = {
  value: number;
  suffix?: string;
  label: string;
  icon?: string;
};

export type Partnership = {
  title: string;
  description: string;
  icon: string;
};

export type DigitalTabKey = "web" | "marketing" | "content";

export type DigitalTab = {
  key: DigitalTabKey;
  label: string;
  title: string;
  description: string;
  laptopImage: string;
  laptopLabel: string;
  phoneImage: string;
};

export type Step = {
  title: string;
  description: string;
};

export type Video = {
  title: string;
  shortTitle: string;
  duration: string;
  views: number;
  category: string;
  thumbnail: string;
  youtubeId: string;
  /** false when the owner turned off "Allow embedding" — these open on YouTube instead */
  embeddable: boolean;
};

export type Testimonial = {
  name: string;
  role: string;
  quote: string;
  avatar: string;
};

export type Enquiry = {
  name: string;
  company: string;
  phone: string;
  email: string;
  service: string;
  message: string;
};

export type JobOpening = {
  title: string;
  department: string;
  location: string;
  type: "Full-time" | "Part-time" | "Contract" | "Internship";
  description: string;
};

export type Perk = {
  title: string;
  description: string;
  icon: string;
};
