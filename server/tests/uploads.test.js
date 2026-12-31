import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { config } from "../src/config.js";
import { app, clearDatabase, request, userAgent } from "./helpers.js";

beforeEach(async () => {
  await clearDatabase();
  config.imgbbKey = "test-key";
});
afterEach(() => vi.unstubAllGlobals());

const png = Buffer.from("fake image bytes");

it("needs a login", async () => {
  await request(app).post("/api/uploads").type("image/png").send(png).expect(401);
});

it("forwards the image to imgbb and returns its address", async () => {
  const agent = await userAgent("a@test.dev");
  const fetchMock = vi.fn(async () =>
    Response.json({ data: { display_url: "https://i.ibb.co/x/turf.png" } }),
  );
  vi.stubGlobal("fetch", fetchMock);

  const res = await agent.post("/api/uploads").type("image/png").send(png).expect(201);
  expect(res.body).toEqual({ url: "https://i.ibb.co/x/turf.png" });
  expect(fetchMock.mock.calls[0][1].body.get("image")).toBe(png.toString("base64"));
});

it("rejects files that are not images", async () => {
  const agent = await userAgent("a@test.dev");
  await agent.post("/api/uploads").type("application/pdf").send(png).expect(415);
});

it("explains the size limit", async () => {
  const agent = await userAgent("a@test.dev");
  const big = Buffer.alloc(4 * 1024 * 1024 + 1);
  const res = await agent.post("/api/uploads").type("image/png").send(big);
  expect(res.status).toBe(413);
  expect(res.body.message).toMatch(/4 MB/);
});

it("says so when no imgbb key is configured", async () => {
  const agent = await userAgent("a@test.dev");
  config.imgbbKey = undefined;
  const res = await agent.post("/api/uploads").type("image/png").send(png);
  expect(res.status).toBe(503);
  expect(res.body.message).toMatch(/paste an image link/i);
});
