import { createServer } from "vite";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const backend = fileURLToPath(new URL("./backend", import.meta.url));
process.env.EASYKART_LOCAL = "1";
process.env.VITE_API_URL = "/api";

try {
  process.chdir(backend);
  const { apiUrl, allowedOrigins } = await import("./backend/server.js");
  if (process.env.MONGO_URI === "mongodb://127.0.0.1:27017/easykart") {
    const { default: Product } = await import("./backend/models/product.js");
    if (!(await Product.exists({}))) {
      const { default: products } = await import("./backend/data/products.js");
      await Product.insertMany(products);
      console.log("Loaded the sample catalog into your empty local store.");
    }
  }

  process.chdir(root);
  const web = await createServer({
    root,
    server: {
      host: "127.0.0.1",
      port: 5186,
      strictPort: false,
      proxy: { "/api": apiUrl },
    },
  });
  await web.listen();
  const url = web.resolvedUrls.local[0];
  allowedOrigins.push(new URL(url).origin);
  console.log("\nEasyKart is ready. Open " + url);
  console.log("This terminal runs both the website and the API. Press Ctrl+C to stop.");
  web.openBrowser();
} catch (error) {
  console.error("EasyKart could not start:", error.message);
  process.exit(1);
}
