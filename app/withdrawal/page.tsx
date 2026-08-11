"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { calculateFee } from "@/lib/pricing";
import { useRequireCashSession } from "@/hooks/useRequireCashSession";
import { useAuth } from "@/components/AuthProvider";


type Channel = {
  id: number;
  name: string;
  category: string;
  uses_pricing_engine: boolean;
};

type BusinessAccount = {
  id: number;
  account_name: string;
};

type BusinessSettings = {
  deposit_fee_small: number;
  deposit_fee_large: number;
};

export default function NewTransactionPage() {
  const { profile } = useAuth();
  const router = useRouter();

  useRequireCashSession();

  const [channels, setChannels] = useState<Channel[]>([]);
  const [businessAccounts, setBusinessAccounts] = useState<
    BusinessAccount[]
  >([]);

  const [settings, setSettings] =
    useState<BusinessSettings | null>(null);

  const [transactionType, setTransactionType] =
    useState("Withdrawal");

  const [channelId, setChannelId] = useState("");

  const [businessAccountId, setBusinessAccountId] =
    useState("");

  const [customerName, setCustomerName] = useState("");

  const [amount, setAmount] = useState("");

  const [customerCharge, setCustomerCharge] =
    useState("");

  const [reference, setReference] = useState("");

  const [remarks, setRemarks] = useState("");

  const [providerFee, setProviderFee] =
    useState(0);

  const [profit, setProfit] = useState(0);

  useEffect(() => {
    loadChannels();
    loadBusinessAccounts();
    loadSettings();
  }, []);

  useEffect(() => {
    if (channelId && amount) {
      calculateProviderFee();
    }
  }, [
    channelId,
    amount,
    customerCharge,
    channels,
    settings,
  ]);

  async function loadSettings() {
    const { data } = await supabase
      .from("business_settings")
      .select(
        "deposit_fee_small,deposit_fee_large"
      )
      .single();

    if (data) {
      setSettings(data);
    }
  }

  async function loadChannels() {
    const { data } = await supabase
      .from("channels")
      .select(
        "id,name,category,uses_pricing_engine"
      )
      .eq("active", true)
      .order("category")
      .order("name");

    if (data) {
      setChannels(data);
    }
  }

  async function loadBusinessAccounts() {
    const { data } = await supabase
      .from("business_accounts")
      .select("id,account_name")
      .order("account_name");

    if (data) {
      setBusinessAccounts(data);
    }
  }

  async function calculateProviderFee() {
  const selectedChannel = channels.find(
    (c) => c.id === Number(channelId)
  );

  if (!selectedChannel) {
    setProviderFee(0);
    setProfit(Number(customerCharge || 0));
    return;
  }

  // Withdrawal by Bank Transfer = NO provider fee
  if (
    transactionType === "Withdrawal" &&
    selectedChannel.category === "Bank Transfer"
  ) {
    setProviderFee(0);
    setProfit(Number(customerCharge || 0));
    return;
  }

  // Channels that don't use pricing engine
  if (!selectedChannel.uses_pricing_engine) {
    const fee =
      Number(amount) < 10000
        ? Number(settings?.deposit_fee_small ?? 20)
        : Number(settings?.deposit_fee_large ?? 70);

    setProviderFee(fee);
    setProfit(Number(customerCharge || 0) - fee);
    return;
  }

  // Pricing engine
  const { data } = await supabase
    .from("provider_fee_rules")
    .select("*")
    .eq("channel_id", Number(channelId))
    .eq("active", true);

  if (!data || data.length === 0) {
    setProviderFee(0);
    setProfit(Number(customerCharge || 0));
    return;
  }

  const fee = calculateFee(Number(amount), data);

  setProviderFee(fee);
  setProfit(Number(customerCharge || 0) - fee);
}
  async function handleSubmit(e: React.FormEvent) {
  e.preventDefault();

  if (!profile) {
    alert("User profile not found.");
    return;
  }

  // Get current open session
  const { data: session, error: sessionError } = await supabase
    .from("cash_sessions")
    .select("id")
    .eq("cashier_id", profile.id)
    .eq("status", "OPEN")
    .single();

  if (sessionError || !session) {
    alert("No open cash session.");
    return;
  }

  const receiptNumber = `KL-${Date.now()}`;

  const { error } = await supabase
    .from("transactions")
    .insert([
      {
        receipt_number: receiptNumber,
customer_name: customerName.trim() || null,
        transaction_type: transactionType,
        channel_id: Number(channelId),
        business_account_id: businessAccountId
          ? Number(businessAccountId)
          : null,
        amount: Number(amount),
        customer_charge: Number(customerCharge),
        provider_fee: providerFee,
        profit: profit,
        cashier_id: profile.id,
        session_id: session.id,
        reference,
        remarks,
      },
    ]);

  if (error) {
    alert(error.message);
    return;
  }

  alert("Transaction recorded successfully.");

  setTransactionType("Withdrawal");
  setChannelId("");
  setBusinessAccountId("");
  setCustomerName("");
  setAmount("");
  setCustomerCharge("");
  setReference("");
  setRemarks("");
  setProviderFee(0);
  setProfit(0);

  router.push("/transactions");
}
  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            New Transaction
          </h1>

          <form
            onSubmit={handleSubmit}
            className="bg-white rounded-xl shadow p-8 space-y-5 max-w-2xl"
          >

            <div>
              <label className="block mb-2 font-semibold">
                Transaction Type
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={transactionType}
                onChange={(e) =>
                  setTransactionType(e.target.value)
                }
              >
                <option>Withdrawal</option>
                <option>Deposit</option>
                <option>Bill Payment</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Channel
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={channelId}
                onChange={(e) =>
                  setChannelId(e.target.value)
                }
                required
              >
                <option value="">
                  Select Channel
                </option>

                {["POS Provider", "Bank Transfer", "Other Mode"].map(
                  (category) => {
                    const items = channels.filter(
                      (channel) =>
                        channel.category === category
                    );

                    if (items.length === 0) return null;

                    return (
                      <optgroup
                        key={category}
                        label={category}
                      >
                        {items.map((channel) => (
                          <option
                            key={channel.id}
                            value={channel.id}
                          >
                            {channel.name}
                          </option>
                        ))}
                      </optgroup>
                    );
                  }
                )}
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Business Account
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={businessAccountId}
                onChange={(e) =>
                  setBusinessAccountId(
                    e.target.value
                  )
                }
              >
                <option value="">
                  Select Business Account
                </option>

                {businessAccounts.map((account) => (
                  <option
                    key={account.id}
                    value={account.id}
                  >
                    {account.account_name}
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
                onChange={(e) =>
                  setAmount(e.target.value)
                }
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
                onChange={(e) =>
                  setCustomerCharge(
                    e.target.value
                  )
                }
                required
              />
            </div>

            <div className="rounded-xl border bg-gray-50 p-5 space-y-4">

              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Provider Fee
                </span>

                <span className="font-bold">
                  ₦{providerFee.toLocaleString()}
                </span>
              </div>

              <div className="flex justify-between">
                <span className="font-medium text-gray-600">
                  Customer Charge
                </span>

                <span className="font-bold">
                  ₦{Number(
                    customerCharge || 0
                  ).toLocaleString()}
                </span>
              </div>

              <hr />

              <div className="flex justify-between">
                <span className="font-semibold">
                  Estimated Profit
                </span>

                <span
                  className={`font-bold text-lg ${
                    profit >= 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  ₦{profit.toLocaleString()}
                </span>
              </div>

            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Reference
              </label>

              <input
                className="border rounded-lg w-full p-3"
                value={reference}
                onChange={(e) =>
                  setReference(e.target.value)
                }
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
                onChange={(e) =>
                  setRemarks(e.target.value)
                }
              />
            </div>

            <button
              type="submit"
              className="w-full bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-semibold"
            >
              Save Transaction
            </button>

            <button
              type="button"
              onClick={() =>
                router.push("/transactions")
              }
              className="w-full mt-3 border border-gray-300 py-4 rounded-xl hover:bg-gray-100"
            >
              Cancel
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}
