"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";

export default function CloseCashSessionPage() {
  const { profile } = useAuth();
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);

  const [actualCash, setActualCash] = useState("");

  useEffect(() => {
    if (profile) {
      loadSession();
    }
  }, [profile]);

  async function loadSession() {
    const { data } = await supabase
      .from("cash_sessions")
      .select("*")
      .eq("cashier_id", profile?.id)
      .eq("status", "OPEN")
      .maybeSingle();

    if (!data) {
      alert("No open cash session.");
      router.push("/dashboard");
      return;
    }

    setSession(data);
    setLoading(false);
  }

  async function closeSession() {
    if (!session) return;

    const actual = Number(actualCash);

    if (isNaN(actual)) {
      alert("Enter the cash counted.");
      return;
    }

    const difference = actual - Number(session.expected_cash);

    const { error } = await supabase
      .from("cash_sessions")
      .update({
        closing_cash: actual,
        difference,
        status: "CLOSED",
        closed_at: new Date().toISOString(),
      })
      .eq("id", session.id);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Cash session closed successfully.");

    router.push("/dashboard");
  }

  if (loading) {
    return <div className="p-10">Loading...</div>;
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8 max-w-xl">

          <h1 className="text-3xl font-bold mb-8">
            Close Cash Session
          </h1>

          <div className="bg-white rounded-xl shadow p-8 space-y-6">

            <div>
              <p className="text-gray-500">
                Opening Cash
              </p>

              <h2 className="text-2xl font-bold">
                ₦{Number(session.opening_cash).toLocaleString()}
              </h2>
            </div>

            <div>
              <p className="text-gray-500">
                Expected Cash
              </p>

              <h2 className="text-2xl font-bold text-green-600">
                ₦{Number(session.expected_cash).toLocaleString()}
              </h2>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Actual Cash Counted
              </label>

              <input
                type="number"
                className="border rounded-lg w-full p-3"
                value={actualCash}
                onChange={(e) =>
                  setActualCash(e.target.value)
                }
              />
            </div>

            <button
              onClick={closeSession}
              className="w-full bg-red-600 hover:bg-red-700 text-white py-4 rounded-xl font-semibold"
            >
              Close Session
            </button>

          </div>

        </div>

      </div>
    </div>
  );
}