"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();

  const [staffId, setStaffId] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function login() {
    setLoading(true);

    // Find the user's email from Staff ID
    const { data: profile, error } = await supabase
      .from("profiles")
      .select("email")
      .eq("staff_id", staffId.toUpperCase())
      .single();

    if (error) {
  console.log("Profile lookup error:", error);
  alert(error.message);
  setLoading(false);
  return;
}

if (!profile) {
  alert("No profile found.");
  setLoading(false);
  return;
}

    // Login using the email behind the Staff ID
    const { error: loginError } =
      await supabase.auth.signInWithPassword({
        email: profile.email,
        password,
      });

    if (loginError) {
      alert(loginError.message);
      setLoading(false);
      return;
    }

    router.push("/dashboard");
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">

      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">

        <h1 className="text-3xl font-bold text-center mb-8">
          KindLedger Login
        </h1>

        <div className="space-y-5">

          <input
            placeholder="Staff ID"
            value={staffId}
            onChange={(e) => setStaffId(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border rounded-lg px-4 py-3"
          />

          <button
            onClick={login}
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg"
          >
            {loading ? "Signing In..." : "Sign In"}
          </button>

        </div>

      </div>

    </div>
  );
}