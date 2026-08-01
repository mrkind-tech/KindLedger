"use client";

import { useEffect, useMemo, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

type Transaction = {
  id: number;
  receipt_number: string;
  customer_name: string;
  transaction_type: string;
  bill_type: string | null;
  amount: number;
  customer_charge: number;
  provider_fee: number;
  profit: number;
  reference: string | null;
  remarks: string | null;
  created_at: string;
  
profiles?: {
  full_name?: string;
} | null;
  channels:
    | {
        name: string;
      }[]
    | null;
};

type Channel = {
  id: number;
  name: string;
};

export default function TransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [channels, setChannels] = useState<Channel[]>([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("All");
  const [channelFilter, setChannelFilter] = useState("All");

  useEffect(() => {
    loadTransactions();
    loadChannels();
  }, []);

  async function loadTransactions() {
  setLoading(true);

  const { data, error } = await supabase
    .from("transactions")
    .select(`
      id,
      receipt_number,
      customer_name,
      transaction_type,
      bill_type,
      amount,
      customer_charge,
      provider_fee,
      profit,
      reference,
      remarks,
      created_at,
      channels(name)
    `)
    .order("created_at", { ascending: false });

  if (error) {
    console.error(error);
    alert(error.message);
    setLoading(false);
    return;
  }

  console.log("Transactions:", data);

  setTransactions((data ?? []) as Transaction[]);

  setLoading(false);
}

  async function loadChannels() {
    const { data } = await supabase
      .from("channels")
      .select("id,name")
      .eq("active", true)
      .order("name");

    setChannels(data || []);
  }

  const filteredTransactions = useMemo(() => {
    return transactions.filter((transaction) => {
      const matchesSearch =
        transaction.customer_name
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        transaction.receipt_number
          .toLowerCase()
          .includes(search.toLowerCase()) ||
        (transaction.reference || "")
          .toLowerCase()
          .includes(search.toLowerCase());

      const matchesType =
        typeFilter === "All" ||
        transaction.transaction_type === typeFilter;

      const matchesChannel =
  channelFilter === "All" ||
  transaction.channels?.[0]?.name === channelFilter;

      return (
        matchesSearch &&
        matchesType &&
        matchesChannel
      );
    });
  }, [
    transactions,
    search,
    typeFilter,
    channelFilter,
  ]);

  const totals = useMemo(() => {
    return filteredTransactions.reduce(
      (acc, item) => {
        acc.transactions += 1;
        acc.amount += item.amount;
        acc.charge += item.customer_charge;
        acc.fee += item.provider_fee;
        acc.profit += item.profit;

        return acc;
      },
      {
        transactions: 0,
        amount: 0,
        charge: 0,
        fee: 0,
        profit: 0,
      }
    );
  }, [filteredTransactions]);

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">
          <h1 className="text-3xl font-bold mb-6">
            Transaction History
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">

            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-gray-500 text-sm">
                Transactions
              </p>
              <h2 className="text-3xl font-bold">
                {totals.transactions}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-gray-500 text-sm">
                Amount
              </p>
              <h2 className="text-3xl font-bold">
                ₦{totals.amount.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-gray-500 text-sm">
                Charges
              </p>
              <h2 className="text-3xl font-bold text-blue-600">
                ₦{totals.charge.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-5">
              <p className="text-gray-500 text-sm">
                Profit
              </p>
              <h2 className="text-3xl font-bold text-green-600">
                ₦{totals.profit.toLocaleString()}
              </h2>
            </div>

          </div>

          <div className="bg-white rounded-xl shadow p-5 mb-6">

            <div className="grid md:grid-cols-3 gap-4">

              <input
                className="border rounded-lg p-3"
                placeholder="Search customer, receipt or reference..."
                value={search}
                onChange={(e) =>
                  setSearch(e.target.value)
                }
              />

              <select
                className="border rounded-lg p-3"
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value)
                }
              >
                <option>All</option>
                <option>Withdrawal</option>
                <option>Deposit</option>
                <option>Transfer</option>
              </select>

              <select
                className="border rounded-lg p-3"
                value={channelFilter}
                onChange={(e) =>
                  setChannelFilter(e.target.value)
                }
              >
                <option>All</option>

                {channels.map((channel) => (
                  <option
                    key={channel.id}
                    value={channel.name}
                  >
                    {channel.name}
                  </option>
                ))}
              </select>

            </div>

          </div>
                    <div className="bg-white rounded-xl shadow overflow-hidden">

            {loading ? (
              <div className="p-8 text-center text-gray-500">
                Loading transactions...
              </div>
            ) : filteredTransactions.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No transactions found.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-4">Receipt</th>
                    <th className="text-left p-4">Customer</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Details</th>
                    <th className="text-right p-4">Amount</th>
                    <th className="text-right p-4">Charge</th>
                    <th className="text-right p-4">Fee</th>
                    <th className="text-right p-4">Profit</th>

<th className="text-left p-4">Cashier</th>

<th className="text-left p-4">Date</th>

<th className="text-center p-4">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredTransactions.map((transaction) => (
                    <tr
                      key={transaction.id}
                      className="border-t hover:bg-gray-50"
                    >
                      <td className="p-4 font-medium">
                        {transaction.receipt_number}
                      </td>

                      <td className="p-4">
                        {transaction.customer_name}
                      </td>

                      <td className="p-4">
                        <span
                          className={`px-2 py-1 rounded-full text-xs font-semibold ${
                            transaction.transaction_type === "Deposit"
                              ? "bg-green-100 text-green-700"
                              : transaction.transaction_type === "Withdrawal"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-blue-100 text-blue-700"
                          }`}
                        >
                          {transaction.transaction_type}
                        </span>
                      </td>

                      <td className="p-4">
  {transaction.transaction_type === "Bill Payment"
    ? transaction.bill_type
    : transaction.channels?.[0]?.name ?? "-"}
</td>

                      <td className="p-4 text-right">
                        ₦{transaction.amount.toLocaleString()}
                      </td>

                      <td className="p-4 text-right">
                        ₦{transaction.customer_charge.toLocaleString()}
                      </td>

                      <td className="p-4 text-right">
                        ₦{transaction.provider_fee.toLocaleString()}
                      </td>

                      <td className="p-4 text-right font-semibold text-green-600">
                        ₦{transaction.profit.toLocaleString()}
                      </td>
                       <td className="p-4">
  {transaction.profiles?.full_name || "Admin"}
</td>
                      <td className="p-4">
                        {new Date(
                          transaction.created_at
                        ).toLocaleString()}
                      </td>
                      
                      <td className="p-4 text-center">
  <button
    onClick={() =>
      window.open(`/receipt/${transaction.id}`, "_blank")
    }
    className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded-lg text-sm"
  >
    📄 View Receipt
  </button>
</td>
                    </tr>
                  ))}
                </tbody>

                <tfoot className="bg-gray-50 font-semibold border-t">
                  <tr>
                    <td colSpan={4} className="p-4">
                      Totals
                    </td>

                    <td className="p-4 text-right">
                      ₦{totals.amount.toLocaleString()}
                    </td>

                    <td className="p-4 text-right">
                      ₦{totals.charge.toLocaleString()}
                    </td>

                    <td className="p-4 text-right">
                      ₦{totals.fee.toLocaleString()}
                    </td>

                    <td className="p-4 text-right text-green-600">
                      ₦{totals.profit.toLocaleString()}
                    </td>

                    <td></td>
                  </tr>
                </tfoot>
              </table>
            )}

          </div>

        </div>
      </div>
    </div>
  );
}