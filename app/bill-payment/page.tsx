"use client";

import { useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/components/AuthProvider";
import { useRequireCashSession } from "@/hooks/useRequireCashSession";

export default function BillPaymentPage() {
  const [billType, setBillType] = useState("Airtime");
  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [customerCharge, setCustomerCharge] = useState("");
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();
  useRequireCashSession();

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    // Get cashier's open session
const { data: session, error: sessionError } = await supabase
  .from("cash_sessions")
  .select("id")
  .eq("cashier_id", profile?.id)
  .eq("status", "OPEN")
  .maybeSingle();

if (sessionError) {
  setLoading(false);
  alert(sessionError.message);
  return;
}

if (!session) {
  setLoading(false);
  alert("Please open your till before recording bill payments.");
  return;
}

    const receiptNumber = `KL-${Date.now()}`;

    const { data, error } = await supabase
      .from("transactions")
      .insert([
        {
  receipt_number: receiptNumber,
  transaction_type: "Bill Payment",
  cashier_id: profile?.id,
  bill_type: billType,
customer_name: customerName.trim() || null,
  session_id: session.id,
  amount: Number(amount),
  customer_charge: Number(customerCharge),
  provider_fee: 0,
  channel_id: null,
  business_account_id: null,
  reference,
  remarks,
}
      ])
      .select("id")
      .single();

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    setBillType("Airtime");
    setCustomerName("");
    setAmount("");
    setCustomerCharge("");
    setReference("");
    setRemarks("");

alert("Bill payment recorded successfully.");

setBillType("Airtime");
setCustomerName("");
setAmount("");
setCustomerCharge("");
setReference("");
setRemarks("");  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">
          <h1 className="text-3xl font-bold mb-8">
            Bill Payment
          </h1>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow p-8 space-y-5 max-w-2xl"
          >
            <div>
              <label className="block mb-2 font-semibold">
                Bill Type
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={billType}
                onChange={(e) => setBillType(e.target.value)}
              >
                <option>Airtime</option>
                <option>Data</option>
                <option>Betting</option>
                <option>TV</option>
                <option>Electricity</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Customer Name
              </label>

             <input
  className="border rounded-lg w-full p-3"
  value={customerName}
  onChange={(e) =>
    setCustomerName(e.target.value)
  }
  placeholder="Customer Name (Optional)"
/>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Amount
              </label>

              <input
                type="number"
                className="border rounded-lg w-full p-3"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Customer Charge
              </label>

              <input
                type="number"
                className="border rounded-lg w-full p-3"
                value={customerCharge}
                onChange={(e) => setCustomerCharge(e.target.value)}
                required
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Estimated Profit
              </label>

              <div className="border rounded-lg bg-gray-50 p-3 font-semibold text-green-600">
                ₦{Number(customerCharge || 0).toFixed(2)}
              </div>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Reference
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Remarks
              </label>

              <textarea
                className="border rounded-lg w-full p-3"
                rows={3}
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-3 rounded-lg"
            >
              {loading ? "Saving..." : "Save Bill Payment"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}