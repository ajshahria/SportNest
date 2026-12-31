import jwt from "jsonwebtoken";
import { beforeEach, describe, expect, it } from "vitest";
import { app, clearDatabase, logIn, request, signUp, userAgent } from "./helpers.js";

beforeEach(clearDatabase);

describe("registration", () => {
  it.each([
    ["too short", "Abc1"],
    ["no uppercase letter", "secret1"],
    ["no lowercase letter", "SECRET1"],
  ])("rejects a password with %s", async (_, password) => {
    const res = await signUp("a@test.dev", password);
    expect(res.status).toBe(400);
    expect(res.body.message).toMatch(/password/i);
  });

  it("creates the account without logging in", async () => {
    const res = await signUp("a@test.dev");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"]).toBeUndefined();
  });

  it("says so when the email is taken, whatever its case", async () => {
    await signUp("a@test.dev").expect(200);
    const res = await signUp("A@test.dev");
    expect(res.status).toBe(409);
    expect(res.body.message).toMatch(/already exists/);
  });
});

describe("login and API token", () => {
  it("rejects a wrong password", async () => {
    await signUp("a@test.dev");
    const res = await logIn(request(app), "a@test.dev", "Wrong1");
    expect(res.status).toBe(401);
  });

  it("does not issue a token without a session", async () => {
    await request(app).post("/api/jwt").expect(401);
  });

  it("stores the token in an HTTPOnly cookie and clears it on logout", async () => {
    await signUp("a@test.dev");
    const agent = request.agent(app);
    await logIn(agent, "a@test.dev").expect(200);

    const issued = await agent.post("/api/jwt").expect(200);
    const cookie = issued.headers["set-cookie"].find((c) => c.startsWith("sportnest_token="));
    expect(cookie).toMatch(/HttpOnly/);
    expect(cookie).toMatch(/SameSite=Lax/);

    await agent.get("/api/bookings").expect(200);
    await agent.delete("/api/jwt").expect(200);
    await agent.get("/api/bookings").expect(401);
  });

  it("rejects a token signed with another secret", async () => {
    const forged = jwt.sign({ email: "a@test.dev" }, "not-the-secret");
    await request(app)
      .get("/api/bookings")
      .set("Cookie", `sportnest_token=${forged}`)
      .expect(401);
  });

  it("logs a user in end to end", async () => {
    const agent = await userAgent("a@test.dev");
    const res = await agent.get("/api/auth/get-session").expect(200);
    expect(res.body.user.email).toBe("a@test.dev");
  });
});
