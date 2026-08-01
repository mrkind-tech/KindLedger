import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      full_name,
      staff_id,
      email,
      password,
      role,
    } = body;

    // -----------------------------
    // Basic validation
    // -----------------------------
    if (
      !full_name ||
      !staff_id ||
      !email ||
      !password ||
      !role
    ) {
      return NextResponse.json(
        {
          error: "All fields are required.",
        },
        {
          status: 400,
        }
      );
    }

    // -----------------------------
    // Check duplicate Staff ID
    // -----------------------------
    const { data: existingStaff } = await supabaseAdmin
      .from("profiles")
      .select("id")
      .eq("staff_id", staff_id)
      .maybeSingle();

    if (existingStaff) {
      return NextResponse.json(
        {
          error: "Staff ID already exists.",
        },
        {
          status: 400,
        }
      );
    }

    // -----------------------------
    // Create Auth User
    // -----------------------------
    const { data: authData, error: authError } =
      await supabaseAdmin.auth.admin.createUser({
        email,
        password,
        email_confirm: true,
      });

    if (authError || !authData.user) {
      return NextResponse.json(
        {
          error:
            authError?.message ??
            "Unable to create authentication user.",
        },
        {
          status: 400,
        }
      );
    }

    // -----------------------------
    // Insert Profile
    // -----------------------------
    const { error: profileError } =
      await supabaseAdmin
        .from("profiles")
        .insert({
          id: authData.user.id,
          full_name,
          email,
          staff_id,
          role,
          active: true,
          phone: null,
          branch: null,
        });

    // Roll back Auth user if profile fails
    if (profileError) {
      await supabaseAdmin.auth.admin.deleteUser(
        authData.user.id
      );

      return NextResponse.json(
        {
          error: profileError.message,
        },
        {
          status: 400,
        }
      );
    }

    return NextResponse.json({
      success: true,
      message: "User created successfully.",
    });
  } catch (err: any) {
    return NextResponse.json(
      {
        error: err.message ?? "Unexpected server error.",
      },
      {
        status: 500,
      }
    );
  }
}