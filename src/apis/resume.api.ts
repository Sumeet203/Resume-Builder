import axios from "axios";

export const getAllResumesApi = async () => {
  const response = await axios.get("/api/resumes");
  return response.data;
};

export const createResumeApi = async (payload: {
  title: string;
  jobTitle: string;
  experienceLevel: string;
}) => {
  const response = await axios.post("/api/resumes/create", payload);

  return response.data;
};

export const deleteResumeApi = async (resumeId: string) => {
  const response = await axios.delete(`/api/resumes/${resumeId}`);

  return response.data;
};