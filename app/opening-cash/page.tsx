"use client";
import { useAuth } from "@/components/AuthProvider";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";

const DENOMINATIONS = [1000, 500, 200, 100, 50];

export default function OpeningCashPage() {
    const router = useRouter();
    const { profile } = useAuth();
  const [quantities, setQuantities] = useState<Record<number, number>>({
    1000: 0,
    500: 0,
    200: 0,
    100: 0,
    50: 0,
  });

  const grandTotal = useMemo(() => {
    return DENOMINATIONS.reduce(
      (sum, note) => sum + note * (quantities[note] || 0),
      0
    );
  }, [quantities]);

  function updateQuantity(note: number, value: string) {
    setQuantities((prev) => ({
      ...prev,
      [note]: Number(value) || 0,
    }));
  }
async function openSession() {
  if (grandTotal <= 0) {
    alert("Please enter at least one denomination.");
    return;
  }

  // Prevent multiple open sessions
  const { data: existingSession, error: existingError } = await supabase
  .from("cash_sessions")
  .select("id")
  .eq("cashier_id", profile?.id)
  .eq("status", "OPEN")
  .maybeSingle();

  if (existingError) {
    alert(existingError.message);
    return;
  }

  if (existingSession) {
    alert("There is already an open cash session.");
    return;
  }

  // Create session
  const { data: session, error: sessionError } = await supabase
    .from("cash_sessions")
    .insert([
      {
  opening_cash: grandTotal,
  cashier_id: profile?.id,
  session_date: new Date().toISOString().split("T")[0],
  status: "OPEN",
}
    ])
    .select("id")
    .single();

  if (sessionError) {
    alert(sessionError.message);
    return;
  }

  // Save denominations
  const rows = DENOMINATIONS.map((note) => ({
    session_id: session.id,
    denomination: note,
    quantity: quantities[note],
    total: note * quantities[note],
    type: "OPENING",
  }));

  const { error: denominationError } = await supabase
    .from("cash_denominations")
    .insert(rows);

  if (denominationError) {
    alert(denominationError.message);
    return;
  }

  alert("Cash session opened successfully.");

  router.push("/dashboard");
}
  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Opening Cash
          </h1>

          <div className="bg-white rounded-xl shadow p-8 max-w-3xl">

            <table className="w-full">

              <thead>
                <tr className="border-b">
                  <th className="text-left pb-4">Denomination</th>
                  <th className="text-center pb-4">Quantity</th>
                  <th className="text-right pb-4">Total</th>
                </tr>
              </thead>

              <tbody>

                {DENOMINATIONS.map((note) => (

                  <tr key={note} className="border-b">

                    <td className="py-5 font-semibold">
                      ₦{note.toLocaleString()}
                    </td>

                    <td className="text-center">

                      <input
                        type="number"
                        min="0"
                        value={quantities[note]}
                        onChange={(e) =>
                          updateQuantity(note, e.target.value)
                        }
                        className="border rounded-lg w-28 text-center p-2"
                      />

                    </td>

                    <td className="text-right font-semibold">
                      ₦{(
                        note * (quantities[note] || 0)
                      ).toLocaleString()}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

            <div className="mt-10 border-t pt-6 flex justify-between items-center">

              <div>

                <p className="text-gray-500">
                  Opening Cash
                </p>

                <h2 className="text-4xl font-bold text-green-600">

                  ₦{grandTotal.toLocaleString()}

                </h2>

              </div>

              <button
  onClick={openSession}
  className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 rounded-xl font-semibold"
>
  Open Session
</button>

            </div>

          </div>

        </div>
      </div>
    </div>
  );
}