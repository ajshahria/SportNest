import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { APIError, createAuthMiddleware } from "better-auth/api";
import { config } from "../config.js";
import { client, db } from "./db.js";
import { demoAccounts } from "./demo-plugin.js";

const { clientId, clientSecret } = config.google;

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: config.authSecret,
  // The browser reaches this API through the client's own origin (see README),
  // so auth cookies and the Google callback belong to that origin.
  baseURL: config.clientUrl,
  trustedOrigins: [config.clientUrl],
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
    minPasswordLength: 6,
  },
  socialProviders:
    clientId && clientSecret ? { google: { clientId, clientSecret } } : {},
  plugins: [demoAccounts()],
  hooks: {
    before: createAuthMiddleware(async (ctx) => {
      if (ctx.path !== "/sign-up/email") return;
      const { email, password } = ctx.body ?? {};

      if (!/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
        throw new APIError("BAD_REQUEST", {
          message: "Password needs an uppercase and a lowercase letter.",
        });
      }

      // With autoSignIn off, Better Auth answers a duplicate sign-up as if it
      // had worked. People need to know they already have an account.
      const existing =
        typeof email === "string" &&
        (await ctx.context.internalAdapter.findUserByEmail(email.toLowerCase()));
      if (existing) {
        throw new APIError("CONFLICT", {
          message: "An account with this email already exists. Log in instead.",
        });
      }
    }),
  },
});
