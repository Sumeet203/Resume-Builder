import { Types } from "mongoose";

export interface IPersonalInfo {
  fullname: string;
  email: string;
  mobile: string;
  location: string;
  github: string;
  linkedIn: string;
  portfolio: string;
}

export interface IWorkExperience {
  company: string;
  position: string;
  employmentType?: string;
  startDate: string;
  endDate: string;
  currentlyWorking?: boolean;
  description: string;
  responsibilities?: string;
  achievements?: string;
}

export interface IProjects {
  title: string;
  description: string;
  githubUrl: string;
  liveUrl: string;
  techStack: string[];
}

export interface IEducation {
  institute: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate: string;
  grade?: string;
}

export interface IResume {
  _id?: string;
  user_id: Types.ObjectId;
  title: string;
  jobTitle?: string;
  experienceLevel?: string;
  templateId?: string;
  completionPercentage?: number;
  summary: string;
  personalInfo: IPersonalInfo;
  workExperience?: IWorkExperience[];
  skills: string[];
  softSkills?: string[];
  projects: IProjects[];
  education: IEducation[];
  certifications: string[];
  isPublic?: boolean;
  publicSlug?: string;
  publishedAt?: Date | null;
  lastAccessedAt?: Date | null;
  lastAnalyzedAt?: Date | null;
  latestAtsScore?: number | null;
  createdAt?: Date;
  updatedAt?: Date;
}
