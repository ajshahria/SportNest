import jwt from "jsonwebtoken";
import request from "supertest";
import app from "../src/app.js";
import { db } from "../src/lib/db.js";
import { TOKEN_COOKIE } from "../src/middleware/verify-token.js";

export const PASSWORD = "Secret1";
const ORIGIN = "http://localhost:3000";

export function signUp(email, password = PASSWORD) {
  return request(app)
    .post("/api/auth/sign-up/email")
    .set("Origin", ORIGIN)
    .send({ name: "Test Player", email, password });
}

export function logIn(agent, email, password = PASSWORD) {
  return agent
    .post("/api/auth/sign-in/email")
    .set("Origin", ORIGIN)
    .send({ email, password });
}

/** A signed-in agent that holds both the session and the API token. */
export async function userAgent(email) {
  await signUp(email).expect(200);
  const agent = request.agent(app);
  await logIn(agent, email).expect(200);
  await agent.post("/api/jwt").expect(200);
  return agent;
}

/** Like userAgent, but skips the slow password steps: only the API token is real. */
export async function tokenAgent(email) {
  await db.collection("user").insertOne({ email, name: "Test Player" });
  const token = jwt.sign({ email }, process.env.JWT_SECRET, { expiresIn: "1h" });
  return request.agent(app).set("Cookie", `${TOKEN_COOKIE}=${token}`);
}

// Empties collections but keeps their indexes.
export async function clearDatabase() {
  for (const { name } of await db.listCollections().toArray()) {
    await db.collection(name).deleteMany({});
  }
}

export { app, request };
