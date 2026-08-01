"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function CashAdjustmentsPage() {
  const [type, setType] = useState("ADD");
  const [amount, setAmount] = useState("");
  const [reason, setReason] = useState("");
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadAdjustments();
  }, []);

  async function loadAdjustments() {
    const { data } = await supabase
      .from("cash_adjustments")
      .select(`
        *,
        cash_sessions!inner(status)
      `)
      .order("created_at", { ascending: false });

    setAdjustments(data ?? []);
  }

  async function saveAdjustment() {
    if (!amount || Number(amount) <= 0) {
      alert("Enter a valid amount.");
      return;
    }

    setSaving(true);

    const { data: session } = await supabase
      .from("cash_sessions")
      .select("id")
      .eq("status", "OPEN")
      .maybeSingle();

    if (!session) {
      alert("No active cash session found.");
      setSaving(false);
      return;
    }

    const { error } = await supabase
      .from("cash_adjustments")
      .insert([
        {
          session_id: session.id,
          adjustment_type: type,
          amount: Number(amount),
          reason,
        },
      ]);

    if (error) {
      alert(error.message);
      setSaving(false);
      return;
    }

    setAmount("");
    setReason("");

    await loadAdjustments();

    alert("Adjustment saved.");

    setSaving(false);
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8 max-w-5xl">

          <h1 className="text-3xl font-bold mb-8">
            Cash Adjustments
          </h1>

          <div className="bg-white rounded-xl shadow p-6 mb-8">

            <div className="mb-5">
              <label className="font-semibold block mb-2">
                Adjustment Type
              </label>

              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="border rounded-lg p-3 w-full"
              >
                <option value="ADD">Add Cash</option>
                <option value="REMOVE">Remove Cash</option>
              </select>
            </div>

            <div className="mb-5">
              <label className="font-semibold block mb-2">
                Amount
              </label>

              <input
                type="number"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border rounded-lg p-3 w-full"
              />
            </div>

            <div className="mb-6">
              <label className="font-semibold block mb-2">
                Reason
              </label>

              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="border rounded-lg p-3 w-full"
                rows={3}
              />
            </div>

            <button
              onClick={saveAdjustment}
              disabled={saving}
              className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700"
            >
              {saving ? "Saving..." : "Save Adjustment"}
            </button>

          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">

            <div className="p-5 border-b">
              <h2 className="text-xl font-semibold">
                Today's Adjustments
              </h2>
            </div>

            <table className="w-full">

              <thead className="bg-gray-100">

                <tr>
                  <th className="text-left p-4">Time</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-right p-4">Amount</th>
                  <th className="text-left p-4">Reason</th>
                </tr>

              </thead>

              <tbody>

                {adjustments.map((item) => (

                  <tr key={item.id} className="border-t">

                    <td className="p-4">
                      {new Date(item.created_at).toLocaleTimeString()}
                    </td>

                    <td className="p-4">
                      {item.adjustment_type === "ADD"
                        ? "🟢 Add"
                        : "🔴 Remove"}
                    </td>

                    <td className="p-4 text-right font-semibold">
                      ₦{Number(item.amount).toLocaleString()}
                    </td>

                    <td className="p-4">
                      {item.reason}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>
      </div>
    </div>
  );
}