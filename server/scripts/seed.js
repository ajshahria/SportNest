import { randomUUID } from "node:crypto";
import { pathToFileURL } from "node:url";
import { auth } from "../src/lib/auth.js";
import { client, facilities } from "../src/lib/db.js";
import { facilitySchema } from "../src/lib/schemas.js";
import { seedFacilities } from "./seed-data.js";

const OWNER_EMAIL = "owner@sportnest.example";

/** Fills an empty database with sample facilities and the account that owns them. */
export async function seed(ownerPassword) {
  if (await facilities.countDocuments()) {
    console.log("Facilities already exist, so nothing was seeded.");
    return;
  }
  const { user } = await auth.api.signUpEmail({
    body: { name: "SportNest Venues", email: OWNER_EMAIL, password: ownerPassword },
  });
  await facilities.insertMany(
    seedFacilities.map((facility) => ({
      ...facilitySchema.parse(facility),
      owner_email: user.email,
      booking_count: 0,
      created_at: new Date(),
    })),
  );
  console.log(`Seeded ${seedFacilities.length} facilities, owned by ${user.email}.`);
}

const runDirectly = import.meta.url === pathToFileURL(process.argv[1]).href;
if (runDirectly) {
  await seed(process.env.SEED_OWNER_PASSWORD || `Aa${randomUUID()}`);
  await client.close();
}
