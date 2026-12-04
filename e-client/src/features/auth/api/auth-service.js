import axiosClient, { refreshAccessToken } from "@/lib/api/axios-client";

function getResponseData(response) {
  return response.data.data;
}

export const authServices = {
  register: async (data) =>
    getResponseData(await axiosClient.post("/auth/register", data)),

  login: async (data) =>
    getResponseData(await axiosClient.post("/auth/login", data)),

  getCurrentUser: async () =>
    getResponseData(await axiosClient.get("/auth/me")),

  refresh: refreshAccessToken,

  logout: async () => axiosClient.post("/auth/logout"),
};
