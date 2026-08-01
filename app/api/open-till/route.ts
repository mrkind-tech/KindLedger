import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  try {
    const { cashier_id, opening_cash } = await req.json();

    if (!cashier_id || opening_cash === undefined) {
      return NextResponse.json(
        { error: "Missing required fields." },
        { status: 400 }
      );
    }

    // Check if cashier already has an open session
    const { data: existingSession } = await supabaseAdmin
      .from("cash_sessions")
      .select("id")
      .eq("cashier_id", cashier_id)
      .eq("status", "OPEN")
      .maybeSingle();

    if (existingSession) {
      return NextResponse.json(
        { error: "You already have an open till." },
        { status: 400 }
      );
    }

    // Create new session
    const { error } = await supabaseAdmin
      .from("cash_sessions")
      .insert({
        cashier_id,
        session_date: new Date().toISOString().split("T")[0],
        opening_cash,
        status: "OPEN",
        opened_at: new Date().toISOString(),
      });

    if (error) {
      return NextResponse.json(
        { error: error.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Till opened successfully.",
    });

  } catch (err: any) {
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}