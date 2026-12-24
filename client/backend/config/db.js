import mongoose from "mongoose";

export default async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI in client/backend/.env or the server environment.");
  }
  const local = process.env.MONGO_URI.startsWith("mongodb://127.0.0.1:27017/");
  try {
    await mongoose.connect(process.env.MONGO_URI, local ? { serverSelectionTimeoutMS: 5000 } : {});
    console.log("Connected to MongoDB");
  } catch {
    if (local) {
      throw new Error("Cannot connect to MongoDB at 127.0.0.1:27017. Check the MongoDB service in Windows Services and try again.");
    }
    throw new Error("MongoDB connection failed. Check MONGO_URI and database access.");
  }
}
