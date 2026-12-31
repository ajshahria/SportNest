import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Repeating a request won't fix a 4xx answer.
      retry: (failures, error) => failures < 2 && !(error.status < 500),
    },
  },
});

/** Every query whose data belongs to the logged-in user starts with this key. */
export const PRIVATE = "private";
