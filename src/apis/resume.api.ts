import axios from "axios";

export const getAllResumesApi = async () => {
  const response = await axios.get("/api/resumes");
  return response.data;
};

export const getResumeByIdApi = async (resumeId: string) => {
  const response = await axios.get(`/api/resumes/${resumeId}`);
  return response.data;
};

export const createResumeApi = async (payload: {
  title: string;
  jobTitle: string;
  experienceLevel: string;
  templateId?: string;
}) => {
  const response = await axios.post("/api/resumes/create", payload);
  return response.data;
};

export const updateResumeApi = async (
  resumeId: string,
  payload: Record<string, unknown>
) => {
  const response = await axios.patch(`/api/resumes/${resumeId}`, payload);
  return response.data;
};

export const deleteResumeApi = async (resumeId: string) => {
  const response = await axios.delete(`/api/resumes/${resumeId}`);
  return response.data;
};

export const duplicateResumeApi = async (resumeId: string) => {
  const response = await axios.post(`/api/resumes/${resumeId}/duplicate`);
  return response.data;
};

export const toggleShareResumeApi = async (
  resumeId: string,
  isPublic: boolean
) => {
  const response = await axios.patch(`/api/resumes/${resumeId}/share`, {
    isPublic,
  });
  return response.data;
};

export const getDashboardOverviewApi = async () => {
  const response = await axios.get("/api/dashboard/overview");
  return response.data;
};
