// Shared content types. Edit the data files, not this file, to change what the portfolio shows.

export type CertificateCategory =
  | "Software Engineering"
  | "Programming"
  | "Data Analytics"
  | "Artificial Intelligence"
  | "Cybersecurity"
  | "Professional Development";

export interface Certificate {
  id: string;
  title: string;
  issuer: string;
  /** ISO date, e.g. "2026-03-14" */
  date: string;
  category: CertificateCategory;
  skills: string[];
  /** Path under /public, e.g. "/assets/certificates/aws-cloud.jpg" */
  image?: string;
  credentialId?: string;
  /** Shows the "Verify Credential" button when present */
  verifyUrl?: string;
}

export type EventCategory =
  | "Hackathons"
  | "Competitions"
  | "Technology Conferences"
  | "Workshops"
  | "Seminars"
  | "Networking Events"
  | "Community Activities"
  | "Ceremonies & Awards";

/** Be precise — this label is shown publicly. */
export type ParticipationRole = "Attendee" | "Participant" | "Volunteer" | "Organizer" | "Winner" | "Recipient";

export interface PortfolioEvent {
  id: string;
  name: string;
  organizer: string;
  /** ISO date */
  date?: string;
  /** City / venue, or "Online" */
  location?: string;
  category: EventCategory;
  role: ParticipationRole;
  /** Optional extra detail for the role, e.g. "1st place, team of 4" — only if true */
  roleDetail?: string;
  description: string;
  skills: string[];
  photos?: string[];
  /** Link or image path to a certificate / evidence */
  evidence?: { label: string; url: string };
}

export type ProjectStatus = "Completed" | "In Development" | "Planned" | "Status TBC";
export type ProjectCategory = "Cybersecurity" | "AI / ML" | "Web App" | "Desktop App" | "Backend / API";

export interface Project {
  id: string;
  title: string;
  tagline: string;
  status: ProjectStatus;
  categories: ProjectCategory[];
  /** Hidden from the site while false */
  visible: boolean;
  thumbnail?: string;
  screenshots?: string[];
  description: string;
  problem: string;
  features: string[];
  tech: string[];
  contribution: string[];
  challenges: { challenge: string; solution: string }[];
  github?: string;
  demo?: string;
  /** Accent colour for the card glow */
  accent: string;
  /** Card icon: shield | cart | utensils | api | code | chart | layers */
  icon?: "shield" | "cart" | "utensils" | "api" | "code" | "chart" | "layers";
}

export interface SkillGroup {
  group: string;
  items: { name: string; icon?: string }[];
}
