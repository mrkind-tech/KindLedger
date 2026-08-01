"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function CashSessionDetailsPage() {
  const { id } = useParams();

  const [session, setSession] = useState<any>(null);
  const [opening, setOpening] = useState<any[]>([]);
  const [closing, setClosing] = useState<any[]>([]);
  const [adjustments, setAdjustments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (id) {
      loadSession();
    }
  }, [id]);

  async function loadSession() {
    // Session
    const { data: sessionData, error: sessionError } = await supabase
      .from("cash_sessions")
      .select("*")
      .eq("id", id)
      .single();

    if (sessionError) {
      alert(sessionError.message);
      setLoading(false);
      return;
    }

    setSession(sessionData);

    // Denominations
    const { data: denominationData } = await supabase
      .from("cash_denominations")
      .select("*")
      .eq("session_id", id);

    setOpening(
      denominationData?.filter((d) => d.type === "OPENING") || []
    );

    setClosing(
      denominationData?.filter((d) => d.type === "CLOSING") || []
    );

    // Adjustments
    const { data: adjustmentData } = await supabase
      .from("cash_adjustments")
      .select("*")
      .eq("session_id", id)
      .order("created_at", { ascending: true });

    setAdjustments(adjustmentData || []);

    setLoading(false);
  }

  if (loading) {
    return <div className="p-8">Loading...</div>;
  }

  if (!session) {
    return <div className="p-8">Session not found.</div>;
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Cash Session #{session.id}
          </h1>

          {/* Summary */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <div className="grid grid-cols-2 gap-4">

              <div>
                <strong>Status:</strong> {session.status}
              </div>

              <div>
                <strong>Opening Cash:</strong> ₦{Number(session.opening_cash).toLocaleString()}
              </div>

              <div>
                <strong>Expected Cash:</strong> ₦{Number(session.expected_cash || 0).toLocaleString()}
              </div>

              <div>
                <strong>Closing Cash:</strong> ₦{Number(session.closing_cash || 0).toLocaleString()}
              </div>

              <div>
                <strong>Difference:</strong> ₦{Number(session.difference || 0).toLocaleString()}
              </div>

              <div>
                <strong>Opened:</strong>{" "}
                {new Date(session.opened_at).toLocaleString()}
              </div>

              <div>
                <strong>Closed:</strong>{" "}
                {session.closed_at
                  ? new Date(session.closed_at).toLocaleString()
                  : "-"}
              </div>

            </div>
          </div>

          {/* Opening Denominations */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">
              Opening Denominations
            </h2>

            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left">Denomination</th>
                  <th className="text-center">Qty</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>

              <tbody>
                {opening.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="py-3">
                      ₦{item.denomination}
                    </td>

                    <td className="text-center">
                      {item.quantity}
                    </td>

                    <td className="text-right">
                      ₦{Number(item.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Closing Denominations */}
          <div className="bg-white rounded-xl shadow p-6 mb-8">
            <h2 className="text-xl font-bold mb-4">
              Closing Denominations
            </h2>

            <table className="w-full">
              <thead>
                <tr>
                  <th className="text-left">Denomination</th>
                  <th className="text-center">Qty</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>

              <tbody>
                {closing.map((item) => (
                  <tr key={item.id} className="border-t">
                    <td className="py-3">
                      ₦{item.denomination}
                    </td>

                    <td className="text-center">
                      {item.quantity}
                    </td>

                    <td className="text-right">
                      ₦{Number(item.total).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Adjustments */}
          <div className="bg-white rounded-xl shadow p-6">
            <h2 className="text-xl font-bold mb-4">
              Cash Adjustments
            </h2>

            {adjustments.length === 0 ? (
              <p>No cash adjustments recorded.</p>
            ) : (
              <table className="w-full">
                <thead>
                  <tr>
                    <th className="text-left">Type</th>
                    <th className="text-right">Amount</th>
                    <th className="text-left">Reason</th>
                  </tr>
                </thead>

                <tbody>
                  {adjustments.map((item) => (
                    <tr key={item.id} className="border-t">
                      <td className="py-3">
                        {item.adjustment_type}
                      </td>

                      <td className="text-right">
                        ₦{Number(item.amount).toLocaleString()}
                      </td>

                      <td>
                        {item.reason || "-"}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}