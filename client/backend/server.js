import { once } from "node:events";
import express from "express";
import cors from "cors";
import "dotenv/config";
import cookieParser from "cookie-parser";

import mongoose from "mongoose";
import connectDB, { connectWhenAvailable } from "./config/db.js";

import assistantRoutes from "./routes/assistantRoutes.js";
import speech from "./routes/speech.js";
import authRoutes from "./routes/authRoutes.js";
import addressRoutes from "./routes/addressRoutes.js";
import productRoutes from "./routes/productRoutes.js";
import cartRoutes from "./routes/cartRoutes.js";
import wishlistRoutes from "./routes/wishlistRoutes.js";
import orderRoutes from "./routes/orderRoutes.js";
import checkoutRoutes from "./routes/checkoutRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import categoryRoutes from "./routes/categoryRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import settingRoutes from "./routes/settingRoutes.js";

const app = express();

if (!process.env.JWT_SECRET?.trim()) {
  throw new Error("Set JWT_SECRET in client/backend/.env or the server environment.");
}
if (process.env.RENDER === "true") {
  if (!process.env.MONGO_URI) throw new Error("Set MONGO_URI in Render.");
  connectWhenAvailable();
} else {
  await connectDB();
}

// The one-terminal launcher adds the actual Vite origin after it binds.
const local = process.env.EASYKART_LOCAL === "1";
export const allowedOrigins = local ? [] : [
  "http://localhost:5173",
  "http://127.0.0.1:5173",
  "http://localhost:4173",
  "http://127.0.0.1:4173",
  "https://easykart.vercel.app",
];

if (!local && process.env.NODE_ENV !== "production") {
  allowedOrigins.push("http://localhost:5174", "http://127.0.0.1:5174");
}

if (!local && process.env.CLIENT_URL) {
  allowedOrigins.push(
    ...process.env.CLIENT_URL.split(",")
      .map((url) => url.trim())
      .filter(Boolean),
  );
}

app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(Object.assign(new Error("Origin denied"), { status: 403 }));
    },
    credentials: true,
  }),
);

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.get("/api/assistant/status", (_req, res) => {
  const database = mongoose.connection.readyState === 1;
  res.json({ database, enabled: database && Boolean(process.env.OPENAI_API_KEY?.trim()) });
});
if (process.env.RENDER !== "true") app.use("/api/assistant/speech", speech);

// Fail closed during an outage. Never queue sign-ins, orders or admin edits.
app.use((_req, res, next) => {
  if (mongoose.connection.readyState === 1) return next();
  res.set("Retry-After", "30").status(503).json({
    success: false,
    message: "The store database is temporarily unavailable. Please try again shortly.",
  });
});

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "🚀 EasyKart Backend is Running Successfully",
  });
});

app.use("/api/assistant", assistantRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/address", addressRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/checkout", checkoutRoutes);
app.use("/api/users", userRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/settings", settingRoutes);
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: "API Route Not Found",
  });
});

// Express 5 forwards errors from async controllers here.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  if (err.code === 11000) {
    return res
      .status(409)
      .json({ success: false, message: "A record with these details already exists" });
  }
  if (err.name === "CastError" || err.name === "ValidationError") {
    return res.status(400).json({ success: false, message: "Invalid request data" });
  }
  if (err.status >= 400 && err.status < 500) {
    const message = err.status === 403 ? "Origin denied" : "Invalid request";
    return res.status(err.status).json({ success: false, message });
  }
  console.error(err.message);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

const port = local ? 0 : Number(process.env.PORT || 5000);
const host = local ? "127.0.0.1" : undefined;
export const server = app.listen({ port, host });

try {
  // Express 5 also calls a listen callback on failure, when address() is null.
  await once(server, "listening");
} catch (error) {
  if (error.code === "EADDRINUSE") {
    console.error("API port " + port + " is already in use. Stop the other server or run npm.cmd run local.");
  } else if (error.code === "EACCES") {
    console.error("Access to API port " + port + " was denied. Choose a different PORT or run npm.cmd run local.");
  } else {
    console.error("API startup failed:", error.message);
  }
  process.exit(1);
}

export const apiUrl = "http://" + (host || "localhost") + ":" + server.address().port;
if (!local) console.log("API ready at " + apiUrl);
