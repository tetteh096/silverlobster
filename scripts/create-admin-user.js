/**
 * One-off script to create an admin user in MongoDB.
 * Run from project root: node scripts/create-admin-user.js
 * Requires: MONGODB_URI in .env.local (or set in env).
 */
const fs = require("fs");
const path = require("path");
const { MongoClient } = require("mongodb");
const bcrypt = require("bcryptjs");

const EMAIL = "admin@gmail.com";
const PASSWORD = "12345678";
const NAME = "Admin";
const DB_NAME = "silverlobster";
const COLLECTION = "users";

function loadEnv() {
  const envPath = path.join(__dirname, "..", ".env.local");
  if (!fs.existsSync(envPath)) {
    console.error(".env.local not found at", envPath);
    process.exit(1);
  }
  const content = fs.readFileSync(envPath, "utf8");
  const env = {};
  content.split("\n").forEach((line) => {
    const trimmed = line.trim();
    if (trimmed && !trimmed.startsWith("#")) {
      const eq = trimmed.indexOf("=");
      if (eq > 0) {
        const key = trimmed.slice(0, eq).trim();
        const val = trimmed.slice(eq + 1).trim();
        const unquoted = val.replace(/^["']|["']$/g, "");
        env[key] = unquoted;
      }
    }
  });
  return env;
}

async function main() {
  const env = loadEnv();
  const uri = env.MONGODB_URI || process.env.MONGODB_URI;
  if (!uri) {
    console.error("MONGODB_URI is not set in .env.local or environment.");
    process.exit(1);
  }

  console.log("Connecting to MongoDB...");
  const client = new MongoClient(uri);
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    const col = db.collection(COLLECTION);

    const existing = await col.findOne({ email: EMAIL.toLowerCase() });
    if (existing) {
      console.log("User", EMAIL, "already exists. You can log in with that email and your password.");
      return;
    }

    const hashed = await bcrypt.hash(PASSWORD, 10);
    await col.createIndex({ email: 1 }, { unique: true }).catch(() => {});
    await col.insertOne({
      email: EMAIL.toLowerCase(),
      password: hashed,
      name: NAME,
      role: "admin",
      createdAt: new Date(),
    });
    console.log("Created user:", EMAIL);
    console.log("You can now sign in at http://localhost:3000/signin with:");
    console.log("  Email:", EMAIL);
    console.log("  Password:", PASSWORD);
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
