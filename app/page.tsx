"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function DashboardPage() {
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    transactions: 0,
    deposits: 0,
    withdrawals: 0,
    amount: 0,
    profit: 0,
  });

  const [recent, setRecent] = useState<any[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    setLoading(true);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await supabase
  .from("transactions")
  .select(`
    *,
    channels(name)
  `)
  .order("created_at", { ascending: false });

    if (error) {
  console.error(error);
  alert(error.message);
  setLoading(false);
  return;
}

    const rows = data ?? [];
    console.log("Dashboard rows:", rows);
    setRecent(rows.slice(0, 10));

    let deposits = 0;
    let withdrawals = 0;
    let amount = 0;
    let profit = 0;

    rows.forEach((row: any) => {
      amount += Number(row.amount);
      profit += Number(row.profit);

      if (row.transaction_type === "Deposit") deposits++;
      if (
        row.transaction_type === "Withdrawal" ||
        row.transaction_type === "Transfer"
      )
        withdrawals++;
    });

    setStats({
      transactions: rows.length,
      deposits,
      withdrawals,
      amount,
      profit,
    });

    setLoading(false);
  }

  const card =
    "bg-white rounded-xl shadow p-6 border border-gray-100";
      return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 className="text-3xl font-bold text-red-600">
  MY NEW DASHBOARD
</h1>
              <p className="text-gray-500">
                Today's business overview
              </p>
            </div>

            <div className="flex gap-3">
              <Link
                href="/transactions/new"
                className="bg-blue-600 text-white px-5 py-3 rounded-lg hover:bg-blue-700"
              >
                New Withdrawal
              </Link>

              <Link
                href="/deposit"
                className="bg-green-600 text-white px-5 py-3 rounded-lg hover:bg-green-700"
              >
                New Deposit
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-5 gap-5 mb-8">

            <div className={card}>
              <p className="text-gray-500 text-sm">Transactions</p>
              <h2 className="text-3xl font-bold mt-2">
                {stats.transactions}
              </h2>
            </div>

            <div className={card}>
              <p className="text-gray-500 text-sm">Deposits</p>
              <h2 className="text-3xl font-bold mt-2 text-green-600">
                {stats.deposits}
              </h2>
            </div>

            <div className={card}>
              <p className="text-gray-500 text-sm">Withdrawals</p>
              <h2 className="text-3xl font-bold mt-2 text-yellow-600">
                {stats.withdrawals}
              </h2>
            </div>

            <div className={card}>
              <p className="text-gray-500 text-sm">Today's Amount</p>
              <h2 className="text-3xl font-bold mt-2">
                ₦{stats.amount.toLocaleString()}
              </h2>
            </div>

            <div className={card}>
              <p className="text-gray-500 text-sm">Today's Profit</p>
              <h2 className="text-3xl font-bold mt-2 text-blue-600">
                ₦{stats.profit.toLocaleString()}
              </h2>
            </div>

          </div>

          <div className="bg-white rounded-xl shadow overflow-hidden">

            <div className="p-5 border-b">
              <h2 className="text-xl font-semibold">
                Recent Transactions
              </h2>
            </div>

            {loading ? (
              <div className="p-8 text-center">
                Loading...
              </div>
            ) : recent.length === 0 ? (
              <div className="p-8 text-center text-gray-500">
                No transactions today.
              </div>
            ) : (
              <table className="w-full text-sm">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="text-left p-4">Receipt</th>
                    <th className="text-left p-4">Customer</th>
                    <th className="text-left p-4">Type</th>
                    <th className="text-left p-4">Channel</th>
                    <th className="text-right p-4">Amount</th>
                    <th className="text-right p-4">Profit</th>
                    <th className="text-left p-4">Time</th>
                  </tr>
                </thead>

                <tbody>
                  {recent.map((transaction: any) => (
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
                        {transaction.transaction_type}
                      </td>

                      <td className="p-4">
                        {transaction.channels?.[0]?.name ?? "-"}
                      </td>

                      <td className="p-4 text-right">
                        ₦{Number(transaction.amount).toLocaleString()}
                      </td>

                      <td className="p-4 text-right text-green-600 font-semibold">
                        ₦{Number(transaction.profit).toLocaleString()}
                      </td>

                      <td className="p-4">
                        {new Date(transaction.created_at).toLocaleTimeString()}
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