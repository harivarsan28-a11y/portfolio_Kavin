export interface Profile {
  id: number;
  full_name: string;
  tagline: string;
  headline: string;
  bio: string;
  location: string;
  email: string;
  availability_status: string;
  github_url: string | null;
  linkedin_url: string | null;
  instagram_url: string | null;
  resume_url: string | null;
  years_experience: number;
  projects_completed: number;
  happy_clients: number;
  updated_at?: string;
}

export interface Project {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  full_case_study: string | null;
  category: string;
  tech_stack: string[];
  live_url: string | null;
  repo_url: string | null;
  gradient_from: string;
  gradient_to: string;
  metrics: string[];
  featured: boolean;
  sort_order: number;
  created_at?: string;
}

export interface Skill {
  id: number;
  name: string;
  category: string;
  proficiency: number;
  years_used: string;
  sort_order: number;
}

export interface Experience {
  id: number;
  role: string;
  company: string;
  location: string;
  period: string;
  is_current: boolean;
  summary: string;
  highlights: string[];
  sort_order: number;
}

export interface ContactMessage {
  id: number;
  name: string;
  email: string;
  subject: string;
  budget_range: string | null;
  message: string;
  status: "unread" | "read" | "archived";
  created_at: string;
}

export interface PortfolioData {
  profile: Profile;
  projects: Project[];
  skills: Skill[];
  experiences: Experience[];
}

export interface ContactPayload {
  name: string;
  email: string;
  subject: string;
  budget_range?: string;
  message: string;
}
