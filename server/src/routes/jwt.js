import { fromNodeHeaders } from "better-auth/node";
import { Router } from "express";
import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { auth } from "../lib/auth.js";
import { HttpError } from "../lib/http-error.js";
import { TOKEN_COOKIE } from "../middleware/verify-token.js";

const ONE_HOUR = 60 * 60;

const cookieOptions = {
  httpOnly: true,
  secure: config.isProduction,
  sameSite: "lax",
  path: "/api",
};

export const jwtRouter = Router();

// Trade a valid Better Auth session for a short-lived API token.
jwtRouter.post("/", async (req, res) => {
  const session = await auth.api.getSession({
    headers: fromNodeHeaders(req.headers),
  });
  if (!session) throw new HttpError(401, "Log in to continue.");

  // Real accounts have no `demo_expires_at`, so it is left out of their token.
  const { email, demo_expires_at } = session.user;
  let expiresIn = ONE_HOUR;
  if (demo_expires_at) {
    // The token must not outlive the demo account.
    expiresIn = Math.min(ONE_HOUR, Math.floor((demo_expires_at - Date.now()) / 1000));
    if (expiresIn <= 0) throw new HttpError(401, "This demo has ended. Start a new one.");
  }

  const token = jwt.sign(demo_expires_at ? { email, demo_expires_at } : { email }, config.jwtSecret, {
    expiresIn,
  });
  res
    .cookie(TOKEN_COOKIE, token, { ...cookieOptions, maxAge: expiresIn * 1000 })
    .json({ ok: true });
});

jwtRouter.delete("/", (req, res) => {
  res.clearCookie(TOKEN_COOKIE, cookieOptions).json({ ok: true });
});
