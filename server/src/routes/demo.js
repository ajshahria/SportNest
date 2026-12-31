import { fromNodeHeaders } from "better-auth/node";
import { Router } from "express";
import { auth } from "../lib/auth.js";
import { createDemoData } from "../lib/demo-data.js";
import { limitDemos } from "../lib/demo-limit.js";

export const demoRouter = Router();

// One request creates a private demo account, fills it and logs the visitor in.
demoRouter.post("/", async (req, res) => {
  const headers = fromNodeHeaders(req.headers);
  // Never swap someone's own login for a demo, or start a second demo by accident.
  if (await auth.api.getSession({ headers })) return res.json({ ok: true });

  await limitDemos(req);
  const demo = await auth.api.startDemo({ headers, returnHeaders: true });
  await createDemoData(demo.response);
  res.set("Set-Cookie", demo.headers.getSetCookie()).status(201).json({ ok: true });
});
