function required(name) {
  const value = process.env[name];
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

export const config = {
  port: Number(process.env.PORT) || 5000,
  isProduction: process.env.NODE_ENV === "production",
  mongoUri: required("MONGODB_URI"),
  clientUrl: required("CLIENT_URL").replace(/\/$/, ""),
  authSecret: required("BETTER_AUTH_SECRET"),
  jwtSecret: required("JWT_SECRET"),
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  },
  imgbbKey: process.env.IMGBB_API_KEY,
};
