import axiosClient from "@/lib/api/axios-client";

function getResponseData(response) {
  return response.data.data;
}

export const orderServices = {
  createOrder: async (data) =>
    getResponseData(await axiosClient.post("/orders/create-order", data)),

  getCustomerOrders: async (params = {}) => {
    const response = await axiosClient.get("/orders/customer-orders", {
      params,
    });
    return {
      orders: response.data.data,
      pagination: response.data.meta,
    };
  },

  getCustomerOrder: async (orderId) =>
    getResponseData(
      await axiosClient.get(
        `/orders/customer-order/${encodeURIComponent(orderId)}`
      )
    ),

  getAdminOrders: async (params = {}) => {
    const response = await axiosClient.get("/orders/admin/get-all-orders", {
      params,
    });
    return {
      orders: response.data.data,
      pagination: response.data.meta,
    };
  },

  getAdminOrder: async (orderId) =>
    getResponseData(
      await axiosClient.get(
        `/orders/admin/get-order/${encodeURIComponent(orderId)}`
      )
    ),

  updateAdminOrderStatus: async ({ orderId, status, cancellationReason }) =>
    getResponseData(
      await axiosClient.patch(
        `/orders/admin/status/${encodeURIComponent(orderId)}`,
        {
          status,
          ...(cancellationReason ? { cancellationReason } : {}),
        }
      )
    ),

  collectAdminCodPayment: async (orderId) =>
    getResponseData(
      await axiosClient.patch(
        `/orders/admin/collect-payment/${encodeURIComponent(orderId)}`
      )
    ),
};
