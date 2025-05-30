import { NextResponse } from "next/server";
import { createClient } from "@/app/utils/supabase/server";

export async function GET() {
  try {
    const supabase = await createClient();

    // Test the connection by checking auth status
    const {
      data: { session },
      error,
    } = await supabase.auth.getSession();

    return NextResponse.json({
      status: "ok",
      supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "NOT SET",
      hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      session: session ? "Active session" : "No session",
      error: error?.message || null,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    const errorMessage =
      error instanceof Error ? error.message : "Unknown error";
    return NextResponse.json(
      {
        status: "error",
        message: errorMessage,
        supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL || "NOT SET",
        hasAnonKey: !!process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
      },
      { status: 500 }
    );
  }
}
