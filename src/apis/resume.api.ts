import apiClient from "@/lib/api-client";

export const getAllResumesApi = async () => {
  const response = await apiClient.get("/api/resumes");
  return response.data;
};

export const getResumeByIdApi = async (resumeId: string) => {
  const response = await apiClient.get(`/api/resumes/${resumeId}`);
  return response.data;
};

export const createResumeApi = async (payload: {
  title: string;
  jobTitle: string;
  experienceLevel: string;
  templateId?: string;
}) => {
  const response = await apiClient.post("/api/resumes/create", payload);
  return response.data;
};

export const updateResumeApi = async (
  resumeId: string,
  payload: Record<string, unknown>
) => {
  const response = await apiClient.patch(`/api/resumes/${resumeId}`, payload);
  return response.data;
};

export const deleteResumeApi = async (resumeId: string) => {
  const response = await apiClient.delete(`/api/resumes/${resumeId}`);
  return response.data;
};

export const duplicateResumeApi = async (resumeId: string) => {
  const response = await apiClient.post(`/api/resumes/${resumeId}/duplicate`);
  return response.data;
};

export const toggleShareResumeApi = async (
  resumeId: string,
  isPublic: boolean
) => {
  const response = await apiClient.patch(`/api/resumes/${resumeId}/share`, {
    isPublic,
  });
  return response.data;
};

export const getDashboardOverviewApi = async () => {
  const response = await apiClient.get("/api/dashboard/overview");
  return response.data;
};
