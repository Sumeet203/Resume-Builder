import apiClient from "@/lib/api-client";

export const generateSummaryApi = async (payload: {
  jobTitle: string;
  experienceLevel: string;
  skills: string[];
}) => {
  const response = await apiClient.post("/api/ai/generate-summary", payload);
  return response.data;
};

export const generateSkillsApi = async (payload: {
  jobTitle: string;
  experienceLevel: string;
}) => {
  const response = await apiClient.post("/api/ai/generate-skills", payload);
  return response.data;
};

export const generateExperienceApi = async (payload: {
  jobRole: string;
  experienceLevel: string;
  techStack?: string[];
  yearsOfExperience?: number;
}) => {
  const response = await apiClient.post(
    "/api/ai/generate-experience-description",
    payload
  );
  return response.data;
};

export const generateProjectDescriptionApi = async (payload: {
  jobTitle: string;
  projectTitle?: string;
  experienceLevel: string;
  techStack: string[];
}) => {
  const response = await apiClient.post(
    "/api/ai/generate-project-description",
    payload
  );
  return response.data;
};

export const improveContentApi = async (payload: { content: string }) => {
  const response = await apiClient.post("/api/ai/improve-content", payload);
  return response.data;
};

export const getATSScoreApi = async (payload: {
  resumeText: string;
  targetJobRole?: string;
  jobDescription?: string;
}) => {
  const response = await apiClient.post("/api/ai/ats-score", payload);
  return response.data;
};

export const analyzeATSResumeApi = async (payload: {
  resumeId?: string;
  resumeText?: string;
  targetJobRole: string;
  jobDescription?: string;
}) => {
  const response = await apiClient.post("/api/ai/ats-analyze", payload);
  return response.data;
};

export const getATSHistoryApi = async (resumeId: string) => {
  const response = await apiClient.get(`/api/ai/ats-history/${resumeId}`);
  return response.data;
};

export const generateResumeRecommendationsApi = async (payload?: {
  resumeId?: string;
}) => {
  const response = await apiClient.post(
    "/api/ai/resume-recommendations",
    payload || {}
  );
  return response.data;
};
