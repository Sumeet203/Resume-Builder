import apiClient from "@/lib/api-client";

export interface RegisterPayload {
  name: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface AuthUser {
  _id: string;
  name: string;
  email: string;
}

export const registerApi = async (payload: RegisterPayload) => {
  const response = await apiClient.post("/api/auth/register", payload);
  return response.data;
};

export const loginApi = async (payload: LoginPayload) => {
  const response = await apiClient.post("/api/auth/login", payload);
  return response.data;
};

export const logoutApi = async () => {
  const response = await apiClient.post("/api/auth/logout");
  return response.data;
};

export const getMeApi = async (): Promise<{
  authenticated: boolean;
  user: AuthUser | null;
}> => {
  const response = await apiClient.get("/api/auth/me");
  return response.data?.data ?? { authenticated: false, user: null };
};
