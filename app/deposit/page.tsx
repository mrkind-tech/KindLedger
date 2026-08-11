"use client";
import { useAuth } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { useRequireCashSession } from "@/hooks/useRequireCashSession";

type Channel = {
  id: number;
  name: string;
};

export default function DepositPage() {
  const [channels, setChannels] = useState<Channel[]>([]);

  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [customerCharge, setCustomerCharge] = useState("");
  const [terminalId, setTerminalId] = useState("");
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
  const [loading, setLoading] = useState(false);
  const { profile } = useAuth();
  const [settings, setSettings] = useState<any>(null);
  useRequireCashSession();

  useEffect(() => {
    loadDepositChannels();
  }, []);

  async function loadDepositChannels() {
    const { data, error } = await supabase
      .from("channels")
      .select("id, name")
      .eq("active", true)
      .eq("allows_deposit", true)
      .order("name");

    if (error) {
      alert(error.message);
      return;
    }

    setChannels(data ?? []);

    if (data && data.length > 0) {
      setTerminalId(String(data[0].id));
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    setLoading(true);
    // Get current cashier's open session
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
  alert("Please open your till before making transactions.");
  return;
}

    const receiptNumber = `KL-${Date.now()}`;

    const providerFee =
  Number(amount) >= 10000 ? 70 : 20;

const { data, error } = await supabase
  .from("transactions")
  .insert([
    {
      receipt_number: receiptNumber,
customer_name: customerName.trim() || null,
      transaction_type: "Deposit",
      cashier_id: profile?.id,
      channel_id: Number(terminalId),
      business_account_id: null,
      session_id: session.id,
      amount: Number(amount),
      customer_charge: Number(customerCharge),
      provider_fee: providerFee,
      reference,
      remarks,
      
    },
  ])
  .select("id")
  .single();

    setLoading(false);

    if (error) {
      alert(error.message);
      return;
    }

    alert("Deposit recorded successfully!");

    setCustomerName("");
    setAmount("");
    setCustomerCharge("");
    setReference("");
    setRemarks("");

    
    
  }

  return (
        <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">
          <h1 className="text-3xl font-bold mb-8">
            New Deposit
          </h1>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow p-8 space-y-5 max-w-2xl"
          >
            <div>
              <label className="block mb-2 font-semibold">
                Deposit Terminal
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={terminalId}
                onChange={(e) => setTerminalId(e.target.value)}
                required
              >
                <option value="">Select Terminal</option>

                {channels.map((channel) => (
                  <option
                    key={channel.id}
                    value={channel.id}
                  >
                    {channel.name}
                  </option>
                ))}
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
                type="text"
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
              {loading ? "Saving..." : "Save Deposit"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}