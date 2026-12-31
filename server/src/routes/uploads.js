import express, { Router } from "express";
import { config } from "../config.js";
import { HttpError } from "../lib/http-error.js";
import { verifyToken } from "../middleware/verify-token.js";

export const uploadsRouter = Router();

const readImage = express.raw({
  type: ["image/jpeg", "image/png", "image/webp"],
  limit: "4mb",
});

// Uploaded files stay on imgbb for good, but a demo account doesn't.
function refuseDemo(req, res, next) {
  if (req.demo) {
    throw new HttpError(403, "Demo accounts can't upload images. Paste an image link instead.");
  }
  next();
}

// Uploads pass through here so the imgbb key never reaches the browser.
uploadsRouter.post("/", verifyToken, refuseDemo, readImage, async (req, res) => {
  if (!config.imgbbKey) {
    throw new HttpError(503, "Image upload isn't set up on this server. Paste an image link instead.");
  }
  if (!Buffer.isBuffer(req.body)) {
    throw new HttpError(415, "Choose a JPG, PNG or WebP image.");
  }

  const form = new FormData();
  form.set("image", req.body.toString("base64"));
  const response = await fetch(`https://api.imgbb.com/1/upload?key=${config.imgbbKey}`, {
    method: "POST",
    body: form,
  });
  if (!response.ok) {
    throw new HttpError(502, "The image host didn't accept that file. Try another image.");
  }
  const { data } = await response.json();
  res.status(201).json({ url: data.display_url });
});
