import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { findUserByEmail, verifyPassword, updatePasswordByEmail } from "@/lib/users-db";

/**
 * POST /api/auth/change-password
 * Body: { currentPassword: string, newPassword: string }
 * Updates the logged-in user's password.
 */
export async function POST(request: Request) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not signed in" }, { status: 401 });
    }

    const body = await request.json();
    const { currentPassword, newPassword } = body;
    if (!currentPassword || !newPassword || typeof newPassword !== "string") {
      return NextResponse.json(
        { error: "Current password and new password are required" },
        { status: 400 }
      );
    }
    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters" },
        { status: 400 }
      );
    }

    const user = await findUserByEmail(session.user.email);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const valid = await verifyPassword(currentPassword, user.password);
    if (!valid) {
      return NextResponse.json(
        { error: "Current password is incorrect" },
        { status: 400 }
      );
    }

    await updatePasswordByEmail(session.user.email, newPassword);
    return NextResponse.json({ success: true, message: "Password updated" });
  } catch (e) {
    console.error("Change password error:", e);
    return NextResponse.json(
      { error: "Failed to update password" },
      { status: 500 }
    );
  }
}
