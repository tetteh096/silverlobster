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

/**
 * Update a user's password by email. Returns true if updated.
 */
export async function updatePasswordByEmail(
  email: string,
  newPassword: string
): Promise<boolean> {
  const db = await getDb();
  const col = db.collection<UserInsert>(COLLECTION);
  const hashed = await bcrypt.hash(newPassword, 10);
  const result = await col.updateOne(
    { email: email.toLowerCase() },
    { $set: { password: hashed } }
  );
  return result.modifiedCount > 0;
}

/** User without password for listing */
export interface UserSummary {
  _id: string;
  email: string;
  name: string;
  role: string;
  createdAt: Date;
}

/**
 * List all users (no password). Newest first.
 */
export async function listUsers(): Promise<UserSummary[]> {
  const db = await getDb();
  const col = db.collection<User>(COLLECTION);
  const list = await col
    .find({}, { projection: { password: 0 } })
    .sort({ createdAt: -1 })
    .toArray();
  return list.map((u) => ({
    _id: (u as any)._id?.toString?.() ?? String((u as any)._id),
    email: u.email,
    name: u.name,
    role: u.role ?? "user",
    createdAt: u.createdAt,
  })) as UserSummary[];
}
