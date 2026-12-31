import { demoLimits } from "./db.js";
import { HttpError } from "./http-error.js";

const HOUR = 60 * 60 * 1000;
const PER_ADDRESS = 10;
const IN_TOTAL = 100;

// The counts live in the database because serverless instances don't share memory.
async function countUp(name) {
  const hour = Math.floor(Date.now() / HOUR);
  const { count } = await demoLimits.findOneAndUpdate(
    { _id: `${name} ${hour}` },
    { $inc: { count: 1 }, $setOnInsert: { expires_at: new Date((hour + 1) * HOUR) } },
    { upsert: true, returnDocument: "after" },
  );
  return count;
}

/** Anyone can start a demo, so this stops a script from filling the database. */
export async function limitDemos(req) {
  // Vercel sets this header to the visitor's address. The last entry is its own.
  const forwarded = req.get("x-vercel-forwarded-for")?.split(",").at(-1).trim().slice(0, 45);
  if ((await countUp(`address ${forwarded || req.ip}`)) > PER_ADDRESS) {
    throw new HttpError(429, "Too many demos were started from your network. Try again in an hour.");
  }
  // Addresses can be shared or faked, so there is a cap for everyone together too.
  if ((await countUp("all")) > IN_TOTAL) {
    throw new HttpError(429, "The demo is very busy right now. Try again in an hour.");
  }
}
