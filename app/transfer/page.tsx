"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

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
  const [providerFee, setProviderFee] = useState(20);
  const [profit, setProfit] = useState(0);
  useEffect(() => {
  const depositAmount = Number(amount);

  if (!depositAmount) {
    setProviderFee(20);
    setProfit(Number(customerCharge || 0) - 20);
    return;
  }

  const fee = depositAmount < 10000 ? 20 : 70;

  setProviderFee(fee);
  setProfit(Number(customerCharge || 0) - fee);
}, [amount, customerCharge]);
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

    const receiptNumber = `KL-${Date.now()}`;

    const providerFee =
  Number(amount) >= 10000 ? 70 : 20;

const { data, error } = await supabase
  .from("transactions")
  .insert([
    {
      receipt_number: receiptNumber,
      customer_name: customerName,
      transaction_type: "Deposit",
      channel_id: Number(terminalId),
      business_account_id: null,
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

    if (channels.length > 0) {
      setTerminalId(String(channels[0].id));
    }
    window.location.href = `/receipt/${data.id}`;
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
                type="text"
                className="border rounded-lg w-full p-3"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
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

            <div className="rounded-lg border bg-gray-50 p-4 space-y-3">
  <div className="flex justify-between">
    <span className="font-medium">Provider Fee</span>
    <span>₦{providerFee.toFixed(2)}</span>
  </div>

  <div className="flex justify-between">
    <span className="font-medium">Estimated Profit</span>
    <span className="font-bold text-green-600">
      ₦{profit.toFixed(2)}
    </span>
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