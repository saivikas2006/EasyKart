import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";

await connectDB();
await mongoose.disconnect();
