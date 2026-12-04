"use client";

import axios from "axios";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { authServices } from "@/features/auth/api/auth-service";
import { AUTH_USER_QUERY_KEY } from "@/features/auth/lib/auth-query-keys";
import {
  clearAccessToken,
  setAccessToken,
} from "@/lib/api/axios-client";

async function getCurrentUser() {
  try {
    return await authServices.getCurrentUser();
  } catch (error) {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      clearAccessToken();
      return null;
    }

    throw error;
  }
}

export function useAuth() {
  const queryClient = useQueryClient();
  const userQuery = useQuery({
    queryKey: AUTH_USER_QUERY_KEY,
    queryFn: getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
  });

  const login = useMutation({
    mutationFn: authServices.login,
    meta: { successMessage: "Signed in successfully." },
    onSuccess: async ({ user, accessToken }) => {
      setAccessToken(accessToken);
      await queryClient.cancelQueries({ queryKey: AUTH_USER_QUERY_KEY });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, user);
    },
  });

  const register = useMutation({
    mutationFn: authServices.register,
    meta: { successMessage: "Account created successfully." },
    onSuccess: async ({ user, accessToken }) => {
      setAccessToken(accessToken);
      await queryClient.cancelQueries({ queryKey: AUTH_USER_QUERY_KEY });
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, user);
    },
  });

  const logout = useMutation({
    mutationFn: authServices.logout,
    meta: { successMessage: "Signed out successfully." },
    onSettled: () => {
      clearAccessToken();
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, null);
    },
  });

  return {
    user: userQuery.data ?? null,
    isAuthenticated: Boolean(userQuery.data),
    isLoading: userQuery.isLoading,
    error: userQuery.error,
    login,
    register,
    logout,
  };
}
