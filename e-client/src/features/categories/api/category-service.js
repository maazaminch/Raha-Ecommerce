import api from "@/lib/api/api-client";
import axiosClient from "@/lib/api/axios-client";

async function getAdminResponseData(request) {
  return (await request).data.data;
}

export const categoryServices = {
  getCategories: async () => {
    const response = await api.get("/categories/get-categories", {
      cache: "no-store",
    });

    return response.data;
  },

  getCategoryBySlug: async (slug) => {
    const response = await api.get(
      `/categories/get-category/${encodeURIComponent(slug)}`,
      {
        cache: "no-store",
      }
    );

    return response.data;
  },

  getAdminCategories: async (params = {}) =>
    getAdminResponseData(
      axiosClient.get("/categories/admin/get-categories", { params })
    ),

  createCategory: async (data) =>
    getAdminResponseData(axiosClient.post("/categories/create-category", data)),

  updateCategory: async ({ categoryId, data }) =>
    getAdminResponseData(
      axiosClient.patch(`/categories/update-category/${categoryId}`, data)
    ),

  toggleCategory: async (categoryId) =>
    getAdminResponseData(
      axiosClient.post(`/categories/toggle-category/${categoryId}`)
    ),
};
