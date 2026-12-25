import mongoose, { Types } from "mongoose";

export interface ICategoryScores {
  keywordMatch: number;
  skillsMatch: number;
  experienceRelevance: number;
  projectsRelevance: number;
  summaryQuality: number;
  formattingReadability: number;
}

export interface IATSActionableSuggestion {
  problem: string;
  whyItMatters: string;
  suggestedImprovement: string;
  priority: "High" | "Medium" | "Low";
  section: string;
}

export interface IATSAnalysis {
  _id?: string;
  resume_id: Types.ObjectId;
  user_id: Types.ObjectId;
  targetJobRole: string;
  jobDescription?: string;
  resumeUpdatedAt?: Date;
  overallScore: number;
  scoreCategory: string;
  summary: string;
  categoryScores: ICategoryScores;
  strengths: string[];
  missingKeywords: {
    importantKeywords: string[];
    technicalSkills: string[];
    toolsAndTechnologies: string[];
    roleTerminology: string[];
  };
  improvements: string[];
  recommendedSkills: string[];
  recommendedAdditions: string[];
  actionableSuggestions: IATSActionableSuggestion[];
  jobDescriptionMatch?: {
    matchScore: number;
    matchedRequirements: string[];
    missingRequirements: string[];
    strongestAreas: string[];
  } | null;
  createdAt?: Date;
  updatedAt?: Date;
}

const atsAnalysisSchema = new mongoose.Schema<IATSAnalysis>(
  {
    resume_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Resume",
      required: true,
      index: true,
    },
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    targetJobRole: {
      type: String,
      required: true,
      trim: true,
    },
    jobDescription: {
      type: String,
      default: "",
    },
    resumeUpdatedAt: {
      type: Date,
      default: null,
    },
    overallScore: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },
    scoreCategory: {
      type: String,
      default: "Needs Improvement",
    },
    summary: {
      type: String,
      default: "",
    },
    categoryScores: {
      keywordMatch: { type: Number, default: 0 },
      skillsMatch: { type: Number, default: 0 },
      experienceRelevance: { type: Number, default: 0 },
      projectsRelevance: { type: Number, default: 0 },
      summaryQuality: { type: Number, default: 0 },
      formattingReadability: { type: Number, default: 0 },
    },
    strengths: { type: [String], default: [] },
    missingKeywords: {
      importantKeywords: { type: [String], default: [] },
      technicalSkills: { type: [String], default: [] },
      toolsAndTechnologies: { type: [String], default: [] },
      roleTerminology: { type: [String], default: [] },
    },
    improvements: { type: [String], default: [] },
    recommendedSkills: { type: [String], default: [] },
    recommendedAdditions: { type: [String], default: [] },
    actionableSuggestions: {
      type: [
        {
          problem: String,
          whyItMatters: String,
          suggestedImprovement: String,
          priority: { type: String, enum: ["High", "Medium", "Low"] },
          section: String,
        },
      ],
      default: [],
    },
    jobDescriptionMatch: {
      type: {
        matchScore: Number,
        matchedRequirements: [String],
        missingRequirements: [String],
        strongestAreas: [String],
      },
      default: null,
    },
  },
  { timestamps: true }
);

const ATSAnalysisModel =
  mongoose.models.ATSAnalysis ||
  mongoose.model<IATSAnalysis>("ATSAnalysis", atsAnalysisSchema);

export default ATSAnalysisModel;
