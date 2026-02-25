import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { createUser, listUsers } from "@/lib/users-db";

/**
 * GET /api/admin/users – list users (no passwords). Requires auth.
 */
export async function GET() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }
    const users = await listUsers();
    return NextResponse.json({ success: true, users });
  } catch (e) {
    console.error("List users error:", e);
    return NextResponse.json(
      { error: "Failed to list users" },
      { status: 500 }
    );
  }
}

/**
 * POST /api/admin/users – create a new user. Requires auth.
 * Body: { email: string, name: string, password: string, role?: "user" | "admin" }
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const body = await request.json();
    const { email, name, password, role } = body;
    if (!email || !name || !password) {
      return NextResponse.json(
        { error: "Email, name and password are required" },
        { status: 400 }
      );
    }
    if (typeof password !== "string" || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const result = await createUser({
      email: String(email).trim(),
      password: String(password),
      name: String(name).trim(),
      role: role === "admin" ? "admin" : "user",
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }
    return NextResponse.json({ success: true, id: result.id });
  } catch (e) {
    console.error("Create user error:", e);
    return NextResponse.json(
      { error: "Failed to create user" },
      { status: 500 }
    );
  }
}
