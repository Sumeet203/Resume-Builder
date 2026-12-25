import mongoose from "mongoose";
import { IResume } from "@/types/resume.types";

const resumeSchema = new mongoose.Schema<IResume>(
  {
    user_id: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      default: "",
      trim: true,
    },
    jobTitle: {
      type: String,
      default: "",
      trim: true,
    },
    experienceLevel: {
      type: String,
      default: "Mid Level",
      trim: true,
    },
    templateId: {
      type: String,
      default: "classic",
    },
    completionPercentage: {
      type: Number,
      default: 0,
    },
    summary: {
      type: String,
      default: "",
    },
    personalInfo: {
      type: {
        fullname: { type: String, default: "" },
        email: { type: String, default: "" },
        mobile: { type: String, default: "" },
        location: { type: String, default: "" },
        github: { type: String, default: "" },
        linkedIn: { type: String, default: "" },
        portfolio: { type: String, default: "" },
      },
      default: {},
    },
    education: {
      type: [
        {
          institute: { type: String, default: "" },
          degree: { type: String, default: "" },
          fieldOfStudy: { type: String, default: "" },
          startDate: { type: String, default: "" },
          endDate: { type: String, default: "" },
          grade: { type: String, default: "" },
        },
      ],
      default: [],
    },
    workExperience: {
      type: [
        {
          company: { type: String, default: "" },
          position: { type: String, default: "" },
          employmentType: { type: String, default: "" },
          startDate: { type: String, default: "" },
          endDate: { type: String, default: "" },
          currentlyWorking: { type: Boolean, default: false },
          description: { type: String, default: "" },
          responsibilities: { type: String, default: "" },
          achievements: { type: String, default: "" },
        },
      ],
      default: [],
    },
    projects: {
      type: [
        {
          title: { type: String, default: "" },
          description: { type: String, default: "" },
          techStack: { type: [String], default: [] },
          githubUrl: { type: String, default: "" },
          liveUrl: { type: String, default: "" },
        },
      ],
      default: [],
    },
    skills: {
      type: [String],
      default: [],
    },
    softSkills: {
      type: [String],
      default: [],
    },
    certifications: {
      type: [String],
      default: [],
    },
    isPublic: {
      type: Boolean,
      default: false,
    },
    publicSlug: {
      type: String,
      unique: true,
      sparse: true,
      trim: true,
    },
    publishedAt: {
      type: Date,
      default: null,
    },
    lastAccessedAt: {
      type: Date,
      default: null,
    },
    lastAnalyzedAt: {
      type: Date,
      default: null,
    },
    latestAtsScore: {
      type: Number,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

const ResumeModel =
  mongoose.models.Resume || mongoose.model<IResume>("Resume", resumeSchema);

export default ResumeModel;
