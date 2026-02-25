import { NextResponse } from "next/server";
import { MongoClient } from "mongodb";

const DB_NAME = "silverlobster";

/**
 * GET /api/test-mongodb - Test MongoDB connection (for debugging).
 * Returns { ok: true } or { ok: false, error: string }.
 */
export async function GET() {
  const uri = process.env.MONGODB_URI;
  if (!uri) {
    return NextResponse.json(
      { ok: false, error: "MONGODB_URI is not set in environment" },
      { status: 503 }
    );
  }

  const client = new MongoClient(uri, { serverSelectionTimeoutMS: 8000 });
  try {
    await client.connect();
    const db = client.db(DB_NAME);
    await db.command({ ping: 1 });
    const collections = await db.listCollections().toArray();
    await client.close();
    return NextResponse.json({
      ok: true,
      database: DB_NAME,
      collections: collections.map((c) => c.name),
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json(
      { ok: false, error: message },
      { status: 503 }
    );
  }
}
