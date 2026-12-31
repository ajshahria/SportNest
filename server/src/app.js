import { toNodeHandler } from "better-auth/node";
import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import { config } from "./config.js";
import { auth } from "./lib/auth.js";
import { ensureIndexes } from "./lib/db.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { bookingsRouter } from "./routes/bookings.js";
import { demoRouter } from "./routes/demo.js";
import { facilitiesRouter } from "./routes/facilities.js";
import { jwtRouter } from "./routes/jwt.js";
import { reviewsRouter } from "./routes/reviews.js";
import { uploadsRouter } from "./routes/uploads.js";

await ensureIndexes();

const app = express();

app.use(helmet());
app.use(cors({ origin: config.clientUrl, credentials: true }));

// Better Auth reads the raw request, so it has to come before express.json().
app.all("/api/auth/*splat", toNodeHandler(auth));

app.use(express.json());
app.use(cookieParser());

app.get("/", (req, res) => res.json({ name: "SportNest API", status: "ok" }));
app.use("/api/jwt", jwtRouter);
app.use("/api/demo", demoRouter);
app.use("/api/facilities", facilitiesRouter);
app.use("/api/bookings", bookingsRouter);
app.use("/api/reviews", reviewsRouter);
app.use("/api/uploads", uploadsRouter);

app.use(notFound);
app.use(errorHandler);

export default app;
