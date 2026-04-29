import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: "Not authorized" }, { status: 401 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || process.env.NEXTAUTH_URL || `https://${request.headers.get("host")}`;
    const secret = process.env.CRON_SECRET || "";

    const cronUrl = new URL("/api/cron/recover-payments", appUrl);
    if (secret) {
      cronUrl.searchParams.set("secret", secret);
    }

    const res = await fetch(cronUrl.toString(), {
      method: "GET",
      headers: {
        // Just in case it checks headers
        "Authorization": `Bearer ${secret}`
      }
    });

    if (!res.ok) {
        throw new Error(`Cron job returned ${res.status}`);
    }

    const data = await res.json();

    return NextResponse.json({ success: true, data });
  } catch (error: any) {
    console.error("Manual recovery trigger error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}