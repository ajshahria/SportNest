// Runs the API with its own local MongoDB. No Atlas account or .env needed.
// Data is kept in .local-db between runs.
import { existsSync, mkdirSync } from "node:fs";
import { MongoMemoryReplSet } from "mongodb-memory-server";

if (existsSync(".env")) process.loadEnvFile(".env"); // picks up Google and imgbb keys
mkdirSync(".local-db", { recursive: true });

const mongo = await MongoMemoryReplSet.create({
  replSet: { count: 1, storageEngine: "wiredTiger" },
  instanceOpts: [{ dbPath: ".local-db", port: 27099 }],
});

process.env.MONGODB_URI = mongo.getUri("sportnest");
process.env.CLIENT_URL ||= "http://localhost:3000";
process.env.BETTER_AUTH_SECRET ||= "local-development-only-auth-secret";
process.env.JWT_SECRET ||= "local-development-only-jwt-secret";

const { seed } = await import("./seed.js");
await seed(process.env.SEED_OWNER_PASSWORD || "Owner123");
await import("../src/index.js");

process.on("SIGINT", async () => {
  await mongo.stop({ doCleanup: false });
  process.exit();
});
