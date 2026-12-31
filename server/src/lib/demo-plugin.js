import { randomUUID } from "node:crypto";
import { createAuthEndpoint } from "better-auth/api";
import { setSessionCookie } from "better-auth/cookies";
import { DEMO_HOURS } from "./demo.js";

// `input: false` means nobody can set the field through sign-up or a profile update.
const fields = { demo_expires_at: { type: "date", required: false, input: false } };

/** Adds auth.api.startDemo(): a new user without a password, already logged in. */
export const demoAccounts = () => ({
  id: "demo-accounts",
  schema: { user: { fields }, session: { fields } },
  endpoints: {
    // Server only: browsers reach it through POST /api/demo, which has the limits.
    startDemo: createAuthEndpoint.serverOnly({ method: "POST" }, async (ctx) => {
      const { internalAdapter } = ctx.context;
      const demo_expires_at = new Date(Date.now() + DEMO_HOURS * 60 * 60 * 1000);
      const user = await internalAdapter.createUser({
        name: "Demo Visitor",
        email: `visitor-${randomUUID().slice(-12)}@demo.sportnest.example`,
        emailVerified: false,
        demo_expires_at,
      });
      // The first `true` is "don't remember me", so the session is never extended.
      const session = await internalAdapter.createSession(
        user.id,
        true,
        { demo_expires_at, expiresAt: demo_expires_at },
        true,
      );
      await setSessionCookie(ctx, { session, user }, true);
      return { email: user.email, demo_expires_at };
    }),
  },
});
