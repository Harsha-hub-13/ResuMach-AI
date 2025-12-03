
export type TemplateId = 
  | 'classic' 
  | 'modern' 
  | 'executive' 
  | 'minimalist' 
  | 'creative' 
  | 'tech'
  | 'corporate'
  | 'timeline'
  | 'elegant'
  | 'grid'
  | 'compact'
  | 'bold'
  | 'artistic'
  | 'swiss'
  | 'warm';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
}

export interface Experience {
  id: string;
  company: string;
  role: string;
  location: string;
  startDate: string;
  endDate: string;
  current: boolean;
  description: string;
}

export interface Education {
  id: string;
  school: string;
  degree: string;
  location: string;
  graduationDate: string;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  link: string;
}

export interface ResumeData {
  fullName: string;
  email: string;
  phone: string;
  linkedin: string;
  website: string;
  location: string;
  summary: string;
  skills: string; // Comma separated for simplicity in edit, parsed in view
  experience: Experience[];
  education: Education[];
  projects: Project[];
}

export interface AtsAnalysis {
  score: number;
  missingKeywords: string[];
  suggestions: string[];
  summaryFeedback: string;
}

export const INITIAL_RESUME: ResumeData = {
  fullName: "Alex Carter",
  email: "alex.carter@example.com",
  phone: "(555) 123-4567",
  linkedin: "linkedin.com/in/alexcarter",
  website: "alexcarter.dev",
  location: "San Francisco, CA",
  summary: "Results-oriented Software Engineer with 5+ years of experience in full-stack development. Proven track record of improving system performance and leading cross-functional teams. Skilled in React, Node.js, and Cloud Infrastructure.",
  skills: "JavaScript, TypeScript, React, Node.js, AWS, Docker, Python, SQL, Agile Methodologies, Git",
  experience: [
    {
      id: '1',
      company: "TechFlow Solutions",
      role: "Senior Software Engineer",
      location: "San Francisco, CA",
      startDate: "2021-03",
      endDate: "",
      current: true,
      description: "• Led a team of 5 engineers to migrate legacy monolith to microservices architecture.\n• Improved application load time by 40% through code splitting and caching strategies.\n• Mentored junior developers and established code quality standards."
    },
    {
      id: '2',
      company: "Innovate Corp",
      role: "Software Developer",
      location: "Austin, TX",
      startDate: "2018-06",
      endDate: "2021-02",
      current: false,
      description: "• Developed and maintained customer-facing web applications using React and Redux.\n• Collaborated with product managers to define feature requirements and timelines.\n• Implemented automated testing pipeline reducing bug rate by 25%."
    }
  ],
  education: [
    {
      id: '1',
      school: "University of Technology",
      degree: "B.S. Computer Science",
      location: "Austin, TX",
      graduationDate: "2018-05"
    }
  ],
  projects: [
    {
      id: '1',
      name: "E-commerce Platform",
      description: "Built a fully functional e-commerce platform with stripe integration.",
      link: "github.com/alex/shop"
    }
  ]
};
