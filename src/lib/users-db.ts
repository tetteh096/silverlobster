import bcrypt from "bcryptjs";
import { getDb } from "./mongodb";
import type { User, UserInsert } from "@/types/user";

const COLLECTION = "users";

async function ensureEmailIndex() {
  const db = await getDb();
  await db.collection(COLLECTION).createIndex({ email: 1 }, { unique: true });
}

export async function createUser(data: {
  email: string;
  password: string;
  name: string;
  role?: "user" | "admin";
}): Promise<{ id: string } | { error: string }> {
  const db = await getDb();
  const col = db.collection<UserInsert>(COLLECTION);

  try {
    await ensureEmailIndex();
  } catch {
    // index may already exist
  }
  const existing = await col.findOne({ email: data.email.toLowerCase() });
  if (existing) {
    return { error: "Email already registered" };
  }

  const hashed = await bcrypt.hash(data.password, 10);
  const doc: UserInsert = {
    email: data.email.toLowerCase(),
    password: hashed,
    name: data.name.trim(),
    role: data.role ?? "user",
    createdAt: new Date(),
  };
  const result = await col.insertOne(doc as never);
  return { id: result.insertedId.toString() };
}

export async function findUserByEmail(email: string): Promise<User | null> {
  const db = await getDb();
  const col = db.collection<User>(COLLECTION);
  const user = await col.findOne({ email: email.toLowerCase() });
  return user as User | null;
}

export async function verifyPassword(
  plainPassword: string,
  hashedPassword: string
): Promise<boolean> {
  return bcrypt.compare(plainPassword, hashedPassword);
}
