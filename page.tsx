
"use client";
import { useAuth } from "@/components/AuthProvider";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";
import { calculateFee } from "@/lib/pricing";
import { useRequireCashSession } from "@/hooks/useRequireCashSession";
import { useRouter } from "next/navigation";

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

export default function NewTransactionPage() {
  const { profile } = useAuth();
  const router = useRouter();
  useRequireCashSession();
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [businessAccounts, setBusinessAccounts] = useState<BusinessAccount[]>([]);

  const [transactionType, setTransactionType] = useState("Withdrawal");
  const [channelId, setChannelId] = useState("");
  const [businessAccountId, setBusinessAccountId] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [amount, setAmount] = useState("");
  const [customerCharge, setCustomerCharge] = useState("");
  const [reference, setReference] = useState("");
  const [remarks, setRemarks] = useState("");
const [providerFee, setProviderFee] = useState(0);
const [profit, setProfit] = useState(0);
 useEffect(() => {
  loadChannels();
  loadBusinessAccounts();
  loadCashSession();
}, [profile]);


async function loadCashSession() {

  if (!profile) return;

  const { data } = await supabase
    .from("cash_sessions")
    .select("id")
    .eq("cashier_id", profile.id)
    .eq("status", "OPEN")
    .maybeSingle();

  setSessionId(data?.id ?? null);
}
useEffect(() => {
  if (channelId && amount) {
    calculateProviderFee();
  }
}, [channelId, amount, customerCharge, channels]);
async function loadChannels() {
  const { data, error } = await supabase
    .from("channels")
.select("id, name, category, uses_pricing_engine")
    .eq("active", true)
    .order("category")
    .order("name");

  if (!error && data) {
    setChannels(data);
  }
}

async function loadBusinessAccounts() {
  const { data, error } = await supabase
    .from("business_accounts")
    .select("id,account_name")
    .order("account_name");

  if (!error && data) {
    setBusinessAccounts(data);
  }
}
async function calculateProviderFee() {
    const selectedChannel = channels.find(
  (channel) => channel.id === Number(channelId)
);
console.log({
  channelId,
  selectedChannel,
  customerCharge,
  amount,
});
if (!selectedChannel) {
  setProviderFee(0);
  setProfit(Number(customerCharge));
  return;
}

if (!selectedChannel.uses_pricing_engine) {

  if (
    transactionType === "Withdrawal" &&
    selectedChannel.category === "Bank Transfer"
  ) {
    setProviderFee(0);
    setProfit(Number(customerCharge));
    return;
  }


  const fee =
    Number(amount) < 10000
      ? 20
      : 70;


  setProviderFee(fee);

  setProfit(
    Number(customerCharge) - fee
  );

  return;
}
  const { data, error } = await supabase
    .from("provider_fee_rules")
    .select("*")
    .eq("channel_id", Number(channelId))
    .eq("active", true);

  if (error || !data || data.length === 0) {
    setProviderFee(0);
    setProfit(Number(customerCharge));
    return;
  }

  const fee = calculateFee(Number(amount), data);

  setProviderFee(fee);
  setProfit(Number(customerCharge) - fee);
}
  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

if (!sessionId) {
  alert("No open cash session.");
  return;
}
    const receiptNumber = `KL-${Date.now()}`;

const { data, error } = await supabase
  .from("transactions")
  .insert([      {
        receipt_number: receiptNumber,
        customer_name: customerName,
        transaction_type: transactionType,
        channel_id: Number(channelId),
business_account_id: businessAccountId
  ? Number(businessAccountId)
  : null,
amount: Number(amount),
        customer_charge: Number(customerCharge),
        provider_fee: providerFee,
        profit,

cashier_id: profile?.id,

session_id: sessionId,
        reference,
        remarks,
      },
   ])
.select("id")
.single();

    if (error) {
      alert(error.message);
      return;
    }


    setCustomerName("");
    setAmount("");
    setCustomerCharge("");
    setReference("");
    setRemarks("");
    setBusinessAccountId("");
setChannelId("");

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
                onChange={(e) => setTransactionType(e.target.value)}
              >
                <option>Withdrawal</option>
                <option>Deposit</option>
                <option>Transfer</option>
              </select>
            </div>

            <div>
              <label className="block mb-2 font-semibold">
                Channel
              </label>

              <select
                className="border rounded-lg w-full p-3"
                value={channelId}
                onChange={(e) => setChannelId(e.target.value)}
                required
              >
                <option value="">Select Channel</option>

                {["POS Provider", "Bank Transfer", "Other Mode"].map((category) => {
  const items = channels.filter(
    (channel) => channel.category === category
  );

  if (items.length === 0) return null;

  return (
    <optgroup key={category} label={category}>
      {items.map((channel) => (
        <option key={channel.id} value={channel.id}>
          {channel.name}
        </option>
      ))}
    </optgroup>
  );
})}
              </select>
            </div>
<div>
  <label className="block mb-2 font-semibold">
    Business Account
  </label>

  <select
    className="border rounded-lg w-full p-3"
    value={businessAccountId}
    onChange={(e) => setBusinessAccountId(e.target.value)}
  >
    <option value="">Select Business Account</option>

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
<div className="rounded-lg border bg-gray-50 p-4 space-y-2">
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
            <button
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
            >
              Save Transaction
            </button>

          </form>

        </div>
      </div>
    </div>
  );
}