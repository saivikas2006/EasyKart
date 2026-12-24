import { randomBytes } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const destination = new URL("../client/backend/.env", import.meta.url);
const template = readFileSync(new URL("./.env.example", destination), "utf8");
try {
  const config = template.replace(
    /^JWT_SECRET=$/m,
    "JWT_SECRET=" + randomBytes(32).toString("hex"),
  );
  writeFileSync(destination, config, { flag: "wx", mode: 0o600 });
  console.log("Created client/backend/.env for local MongoDB.");
} catch (error) {
  if (error.code !== "EEXIST") throw error;
  console.log("Kept your existing client/backend/.env.");
}
