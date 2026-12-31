// Values pasted into a hosting dashboard can pick up stray spaces or line breaks.
const env = (name) => process.env[name]?.trim();

function required(name) {
  const value = env(name);
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export const config = {
  port: Number(env("PORT")) || 5000,
  isProduction: env("NODE_ENV") === "production",
  mongoUri: required("MONGODB_URI"),
  clientUrl: required("CLIENT_URL").replace(/\/$/, ""),
  authSecret: required("BETTER_AUTH_SECRET"),
  jwtSecret: required("JWT_SECRET"),
  google: {
    clientId: env("GOOGLE_CLIENT_ID"),
    clientSecret: env("GOOGLE_CLIENT_SECRET"),
  },
  imgbbKey: env("IMGBB_API_KEY"),
};
