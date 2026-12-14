import api from "@/lib/api/api-client";
import axiosClient from "@/lib/api/axios-client";

export const productServices = {
  getProducts: async (params = {}) => {
    const response = await api.get("/products/get-products", {
      params: {
        page: 1,
        limit: 20,
        ...params,
      },
      next: {
        revalidate: 300,
        tags: ["products"],
      },
    });

    return {
      products: response.data,
      pagination: response.meta,
    };
  },

  getProductById: async (productId) => {
    const response = await api.get(
      `/products/get-product/${encodeURIComponent(productId)}`,
      { cache: "no-store" }
    );

    return response.data;
  },

  getAdminProducts: async (params = {}) => {
    const response = await axiosClient.get("/products/admin/get-products", {
      params: {
        page: 1,
        limit: 20,
        ...params,
      },
    });

    return {
      products: response.data.data,
      pagination: response.data.meta,
    };
  },

  getAdminProductById: async (productId) => {
    const response = await axiosClient.get(
      `/products/admin/get-product/${encodeURIComponent(productId)}`
    );

    return response.data.data;
  },

  createAdminProduct: async (data) => {
    const response = await axiosClient.post("/products/create-product", data);
    return response.data.data;
  },

  generateDescription: async (data) => {
  const response = await axiosClient.post(
    "/products/admin/generate-description",
    data
  );

  return response.data.data;
},

  updateAdminProduct: async ({ productId, data }) => {
    const response = await axiosClient.patch(
      `/products/update-product/${encodeURIComponent(productId)}`,
      data
    );

    return response.data.data;
  },

  toggleAdminProduct: async (productId) => {
    const response = await axiosClient.post(
      `/products/toggle-product/${encodeURIComponent(productId)}`
    );

    return response.data.data;
  },

  uploadAdminProductMedia: async (files) => {
    const formData = new FormData();
    files.forEach((file) => formData.append("upload", file));
    const response = await axiosClient.post(
      "/products/admin/upload-media",
      formData
    );

    return response.data.data.upload;
  },
};