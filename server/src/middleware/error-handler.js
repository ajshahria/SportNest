import { ZodError } from "zod";

export function notFound(req, res) {
  res.status(404).json({ message: "There is nothing at this address." });
}

// Express recognises error handlers by their four arguments.
export function errorHandler(err, req, res, next) {
  if (err instanceof ZodError) {
    return res.status(400).json({ message: err.issues[0].message });
  }
  if (err.type === "entity.too.large") {
    return res.status(413).json({ message: "That file is too large. The limit is 4 MB." });
  }
  // HttpError, plus body-parser errors such as malformed JSON
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ message: err.message });
  }
  console.error(err);
  res
    .status(err.status ?? 500)
    .json({ message: err.status ? err.message : "Something went wrong on our side. Try again." });
}
