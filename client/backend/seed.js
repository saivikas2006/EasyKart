import "dotenv/config";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import Product from "./models/product.js";
import products from "./data/products.js";

await connectDB();
try {
  // Keep existing products and the IDs referenced by carts and orders.
  const result = await Product.bulkWrite(
    products.map((product) => ({
      updateOne: {
        filter: { slug: product.slug },
        update: { $setOnInsert: product },
        upsert: true,
        timestamps: false,
      },
    })),
  );
  console.log(`Added ${result.upsertedCount} products. Existing products kept.`);
} finally {
  await mongoose.disconnect();
}
