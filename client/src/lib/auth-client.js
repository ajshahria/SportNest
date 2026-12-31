import { createAuthClient } from "better-auth/react";

// No baseURL: the API is served from this same origin under /api.
export const authClient = createAuthClient();
