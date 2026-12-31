import { afterEach, expect, it, vi } from "vitest";

afterEach(() => {
  vi.unstubAllEnvs();
  vi.resetModules();
});

it("ignores spaces and line breaks around pasted settings", async () => {
  vi.stubEnv("CLIENT_URL", " https://sportnest.example/\n");
  vi.stubEnv("GOOGLE_CLIENT_ID", "\n123-abc.apps.googleusercontent.com");
  vi.stubEnv("GOOGLE_CLIENT_SECRET", "secret \r\n");
  vi.stubEnv("IMGBB_API_KEY", "\tkey\n");
  vi.resetModules();
  const { config } = await import("../src/config.js");

  expect(config.clientUrl).toBe("https://sportnest.example");
  expect(config.google).toEqual({
    clientId: "123-abc.apps.googleusercontent.com",
    clientSecret: "secret",
  });
  expect(config.imgbbKey).toBe("key");
});

it("treats a blank required setting as missing", async () => {
  vi.stubEnv("JWT_SECRET", " \n");
  vi.resetModules();
  await expect(import("../src/config.js")).rejects.toThrow("JWT_SECRET");
});
