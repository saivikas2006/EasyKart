import mongoose from "mongoose";

export default async function connectDB() {
  if (!process.env.MONGO_URI) {
    throw new Error("Set MONGO_URI in client/backend/.env or the server environment.");
  }
  const local = process.env.MONGO_URI.startsWith("mongodb://127.0.0.1:27017/");
  try {
    await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: local ? 5000 : 12000 });
    console.log("Connected to MongoDB");
  } catch (error) {
    if (local) {
      throw new Error("Cannot connect to MongoDB at 127.0.0.1:27017. Check the MongoDB service in Windows Services and try again.", { cause: error });
    }
    throw publicConnectionError(error);
  }
}

// The raw error may contain a connection string. Only expose the driver error code.
function publicConnectionError(error) {
  const first = error.reason?.servers?.values().next().value?.error;
  const code = first?.cause?.code || first?.code || error.cause?.code || error.code || error.name;
  const reason = /^[A-Za-z0-9_]{1,48}$/.test(code) ? code : "unavailable";
  return new Error("MongoDB connection failed (" + reason + "). Check MONGO_URI and database access.");
}

// Mongoose reconnects after a successful connection. Only the initial attempt needs retries.
export async function connectWhenAvailable() {
  try {
    await connectDB();
  } catch (error) {
    console.error(error.message);
    setTimeout(connectWhenAvailable, 30000).unref();
  }
}
