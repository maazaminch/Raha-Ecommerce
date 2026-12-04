"use client";

import {
  MutationCache,
  QueryCache,
  QueryClient,
  QueryClientProvider,
} from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { AUTH_USER_QUERY_KEY } from "@/features/auth/lib/auth-query-keys";
import { getApiErrorMessage } from "@/lib/api/get-api-error-message";

export default function QueryProvider({ children }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            retry: false,
            refetchOnWindowFocus: false,
          },
        },
        queryCache: new QueryCache({
          onError: (error, query) => {
            if (
              query.meta?.skipGlobalErrorToast ||
              query.state.data !== undefined
            ) {
              return;
            }

            toast.error(getApiErrorMessage(error));
          },
        }),
        mutationCache: new MutationCache({
          onError: (error, _variables, _onMutateResult, mutation) => {
            if (mutation.meta?.skipGlobalErrorToast) return;

            toast.error(getApiErrorMessage(error));
          },
          onSuccess: (_data, _variables, _onMutateResult, mutation) => {
            const successMessage = mutation.meta?.successMessage;
            if (typeof successMessage === "string") {
              toast.success(successMessage);
            }
          },
        }),
      })
  );

  useEffect(() => {
    const handleExpiredSession = () => {
      queryClient.setQueryData(AUTH_USER_QUERY_KEY, null);
    };

    window.addEventListener("auth:expired", handleExpiredSession);
    return () => {
      window.removeEventListener("auth:expired", handleExpiredSession);
    };
  }, [queryClient]);

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
