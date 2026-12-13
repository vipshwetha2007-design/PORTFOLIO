export type CertificateCategory =
  | 'Artificial Intelligence & Machine Learning'
  | 'Web Development'
  | 'Programming & Software Development'
  | 'Cloud & Technology'
  | 'Internships'
  | 'Hackathons & Competitions'
  | 'Workshops & Technical Events'
  | 'Other Certifications';

export const CERTIFICATE_CATEGORIES: CertificateCategory[] = [
  'Artificial Intelligence & Machine Learning',
  'Web Development',
  'Programming & Software Development',
  'Cloud & Technology',
  'Internships',
  'Hackathons & Competitions',
  'Workshops & Technical Events',
  'Other Certifications',
];

export interface HeroProfile {
  brandName: string;
  heading: string;
  subtitle: string;
  intro: string;
  ctaLabel: string;
  portraitUrl: string;
}

export interface AboutProfile {
  bioPrimary: string;
  bioSecondary: string;
  education: string;
  college: string;
  department: string;
  currentYear: string;
  technicalInterests: string;
  careerGoals: string;
  codingHighlights: string;
}

export interface SkillCategory {
  id: string;
  number: string;
  name: string;
  description: string;
  skills: string[];
}

export interface ExperienceItem {
  id: string;
  organization: string;
  role: string;
  duration: string;
  type: 'Internship' | 'Virtual Job Simulation';
  responsibilities: string[];
  skillsGained: string[];
  logoUrl?: string;
}

export interface ProjectItem {
  id: string;
  number: string;
  name: string;
  subtitle: string;
  category: string;
  shortDescription: string;
  problemStatement: string;
  solution: string;
  technologies: string[];
  keyFeatures: string[];
  heroVisual: string;
  screenshots: string[];
  githubUrl: string;
  liveDemoUrl: string;
  accentColor: string;
  featured: boolean;
}

export interface AchievementItem {
  id: string;
  number: string;
  competition: string;
  award: string;
  ranking: string;
  description: string;
  year: string;
  proofUrl?: string;
  proofType?: 'image' | 'pdf';
  featured: boolean;
}

export interface CertificateItem {
  id: string;
  title: string;
  organization: string;
  recipientName: string;
  issueDate: string;
  sortDate?: string;
  credentialId: string;
  verificationUrl: string;
  category: CertificateCategory;
  fileUrl: string;
  fileName: string;
  fileType: 'pdf' | 'image';
  highlights?: string;
  extractionMethod?: 'pdf-text' | 'gemini-ocr' | 'manual' | 'verified-upload';
  createdAt: string;
}

export interface ResumeData {
  fileUrl: string;
  fileName: string;
  updatedAt: string;
}

export interface ContactInfo {
  email: string;
  academicEmail: string;
  linkedin: string;
  github: string;
  location: string;
  footerTagline?: string;
  footerNote?: string;
}

export interface ContactSubmission {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface PortfolioData {
  hero: HeroProfile;
  about: AboutProfile;
  skillCategories: SkillCategory[];
  experiences: ExperienceItem[];
  projects: ProjectItem[];
  achievements: AchievementItem[];
  certificates: CertificateItem[];
  resume: ResumeData;
  contact: ContactInfo;
  marqueeImages?: Record<string, string>;
}

export interface AuthStatus {
  configured: boolean;
  needsSetup: boolean;
  authenticated: boolean;
  ocrAvailable: boolean;
}
