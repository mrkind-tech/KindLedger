"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";

const notes = [1000, 500, 200, 100, 50];

export default function ClosingCashPage() {
  const [session, setSession] = useState<any>(null);
  const [counts, setCounts] = useState<Record<number, number>>({});
  const [loading, setLoading] = useState(true);
  const [cashAdded, setCashAdded] = useState(0);
const [cashRemoved, setCashRemoved] = useState(0);
const [expectedCashValue, setExpectedCashValue] = useState(0);
const { profile } = useAuth();

  useEffect(() => {
    loadSession();
  }, []);

  async function loadSession() {
  const { data } = await supabase
  .from("cash_sessions")
  .select("*")
  .eq("cashier_id", profile?.id)
  .eq("status", "OPEN")
  .maybeSingle();

  setSession(data);

  if (data) {
    const { data: adjustments } = await supabase
      .from("cash_adjustments")
      .select("*")
      .eq("session_id", data.id);

    let added = 0;
    let removed = 0;

    adjustments?.forEach((item: any) => {
      if (item.adjustment_type === "ADD") {
        added += Number(item.amount);
      }

      if (item.adjustment_type === "REMOVE") {
        removed += Number(item.amount);
      }
    });

    setCashAdded(added);
    setCashRemoved(removed);
    const { data: transactions } = await supabase
  .from("transactions")
  .select("*")
  .eq("session_id", data.id);
 let deposits = 0;
let withdrawals = 0;
let billPayments = 0;
let transfers = 0;
let charges = 0;

transactions?.forEach((trx: any) => {
  switch (trx.transaction_type) {
    case "Deposit":
      deposits += Number(trx.amount);
      break;

    case "Withdrawal":
      withdrawals += Number(trx.amount);
      break;

    case "Bill Payment":
      billPayments += Number(trx.amount);
      break;

    case "Transfer":
      transfers += Number(trx.amount);
      break;
  }

  charges += Number(trx.customer_charge || 0);
});

const expected =
  Number(data.opening_cash) +
  deposits +
  charges -
  withdrawals -
  billPayments -
  transfers +
  added -
  removed;

setExpectedCashValue(expected);
  }

  setLoading(false);
}

  function totalCash() {
    return notes.reduce(
      (sum, note) => sum + note * (counts[note] || 0),
      0
    );
  }


  function expectedCash() {
  return expectedCashValue;
}

function difference() {
  return totalCash() - expectedCash();
}
async function closeSession() {
  if (!session) return;

  // Save denomination counts
  const denominationRows = notes.map((note) => ({
    session_id: session.id,
    denomination: note,
    quantity: counts[note] || 0,
    total: note * (counts[note] || 0),
    type: "CLOSING",
  }));

  const { error: denominationError } = await supabase
    .from("cash_denominations")
    .insert(denominationRows);

  if (denominationError) {
    alert(denominationError.message);
    return;
  }

  // Update the cash session
  const { error: sessionError } = await supabase
    .from("cash_sessions")
    .update({
      closing_cash: totalCash(),
      expected_cash: expectedCash(),
      difference: difference(),
      closed_at: new Date().toISOString(),
      status: "CLOSED",
    })
    .eq("id", session.id);

  if (sessionError) {
    alert(sessionError.message);
    return;
  }

  alert("Cash session closed successfully!");

  window.location.href = "/";
}
  if (loading)
    return (
      <div className="p-10">
        Loading...
      </div>
    );

  if (!session)
    return (
      <div className="p-10">
        No Open Cash Session
      </div>
    );

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Close Cash Session
          </h1>

          <div className="bg-white rounded-xl shadow p-6">

            <table className="w-full">

              <thead>
                <tr>
                  <th className="text-left">Denomination</th>
                  <th>Qty</th>
                  <th className="text-right">Total</th>
                </tr>
              </thead>

              <tbody>

                {notes.map((note) => (
                  <tr key={note} className="border-t">

                    <td className="py-4">
                      ₦{note}
                    </td>

                    <td className="text-center">

                      <input
                        type="number"
                        min="0"
                        value={counts[note] || ""}
                        onChange={(e) =>
                          setCounts({
                            ...counts,
                            [note]: Number(e.target.value),
                          })
                        }
                        className="border rounded px-3 py-2 w-24 text-center"
                      />

                    </td>

                    <td className="text-right">
                      ₦{(
                        note *
                        (counts[note] || 0)
                      ).toLocaleString()}
                    </td>

                  </tr>
                ))}

              </tbody>

            </table>

            <div className="mt-8 space-y-3 text-right">

  <div className="text-lg">
    Expected Cash:
    <span className="font-bold ml-3">
      ₦{expectedCash().toLocaleString()}
    </span>
  </div>

  <div className="text-lg">
    Actual Cash:
    <span className="font-bold text-green-600 ml-3">
      ₦{totalCash().toLocaleString()}
    </span>
  </div>

  <div
    className={`text-xl font-bold ${
      difference() === 0
        ? "text-green-600"
        : difference() < 0
        ? "text-red-600"
        : "text-blue-600"
    }`}
  >
    Difference:
    <span className="ml-3">
      ₦{difference().toLocaleString()}
    </span>
  </div>

</div>
<div className="mt-8 flex justify-end">
  <button
    onClick={closeSession}
    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold"
  >
    Close Session
  </button>
</div>

          </div>

        </div>
      </div>
    </div>
  );
}