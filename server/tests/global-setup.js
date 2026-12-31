import { MongoMemoryReplSet } from "mongodb-memory-server";

export default async function setup() {
  const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });

  process.env.MONGODB_URI = mongo.getUri("sportnest-test");
  process.env.CLIENT_URL = "http://localhost:5173";
  process.env.BETTER_AUTH_SECRET = "test-auth-secret-at-least-32-characters";
  process.env.JWT_SECRET = "test-jwt-secret";

  return () => mongo.stop();
}
