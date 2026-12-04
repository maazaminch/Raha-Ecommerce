import axiosClient from "@/lib/api/axios-client";

export const cartServices = {
  getCart: async () => {
    const response = await axiosClient.get("/cart/get-cart");
    return response.data.data;
  },

  addItem: async (productVariantId, quantity) => {
    const response = await axiosClient.post("/cart/items/add-item", {
      productVariantId,
      quantity,
    });

    return response.data.data;
  },

  updateItemQuantity: async ({ cartItemId, quantity }) => {
    const response = await axiosClient.patch(
      `/cart/items/update-quantity/${encodeURIComponent(cartItemId)}`,
      { quantity }
    );
    return response.data.data;
  },

  removeItem: async (cartItemId) => {
    const response = await axiosClient.delete(
      `/cart/items/remove-item/${encodeURIComponent(cartItemId)}`
    );
    return response.data.data;
  },

  clearCart: async () => {
    const response = await axiosClient.delete("/cart/clear-cart");
    return response.data.data;
  },
};
