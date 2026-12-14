import axios from "axios";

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
  const response = await axios.post("/api/auth/register", payload);
  return response.data;
};

export const loginApi = async (payload: LoginPayload) => {
  const response = await axios.post("/api/auth/login", payload);
  return response.data;
};

export const logoutApi = async () => {
  const response = await axios.post("/api/auth/logout");
  return response.data;
};

export const getMeApi = async (): Promise<{
  authenticated: boolean;
  user: AuthUser | null;
}> => {
  const response = await axios.get("/api/auth/me");
  return response.data?.data ?? { authenticated: false, user: null };
};
