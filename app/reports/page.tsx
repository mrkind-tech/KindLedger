"use client";
import { getDashboardData } from "@/lib/dashboard";
import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function ReportsPage() {
  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState({
    deposits: 0,
    withdrawals: 0,
    bills: 0,
    charges: 0,
    fees: 0,
    profit: 0,
  });

  const [cashSummary, setCashSummary] = useState({
    openingCash: 0,
    expectedCash: 0,
    closingCash: 0,
    difference: 0,
  });

  const [cashiers, setCashiers] = useState<any[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {
    await Promise.all([
      loadSummary(),
      loadCashSummary(),
      loadCashierPerformance(),
    ]);

    setLoading(false);
  }

  async function loadSummary() {
  const { data: profile } = await supabase.auth.getUser();

  if (!profile.user) return;

  const dashboard = await getDashboardData(profile.user.id);

  setSummary({
    deposits: dashboard.deposits,
    withdrawals: dashboard.withdrawals,
    bills: dashboard.bills,
    charges: dashboard.charges,
    fees: dashboard.providerFees,
    profit: dashboard.profit,
  });
}

  async function loadCashSummary() {
  const { data: profile } = await supabase.auth.getUser();

  if (!profile.user) return;

  const dashboard = await getDashboardData(profile.user.id);

  setCashSummary({
    openingCash: dashboard.openingCash,
    expectedCash: dashboard.expectedCash,
    closingCash: dashboard.cashDrawer,
    difference:
      dashboard.cashDrawer - dashboard.expectedCash,
  });
}

  async function loadCashierPerformance() {
  const { data, error } = await supabase
    .from("transactions")
    .select(`
      profit,
      profiles:cashier_id(full_name)
    `);

  if (error) return;

  const grouped: Record<
    string,
    {
      transactions: number;
      profit: number;
    }
  > = {};

  data?.forEach((t: any) => {
    const name =
      t.profiles?.full_name ?? "Unknown";

    if (!grouped[name]) {
      grouped[name] = {
        transactions: 0,
        profit: 0,
      };
    }

    grouped[name].transactions++;

    grouped[name].profit += Number(
      t.profit ?? 0
    );
  });

  setCashiers(
    Object.entries(grouped).map(
      ([name, value]) => ({
        name,
        ...value,
      })
    )
  );
}

  if (loading) {
    return (
      <div className="p-10">
        Loading Reports...
      </div>
    );
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">

      <Sidebar />

      <div className="flex-1">

        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Reports Dashboard
          </h1>

          {/* BUSINESS SUMMARY */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Today's Deposits</p>
              <h2 className="text-3xl font-bold text-green-600">
                ₦{summary.deposits.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Today's Withdrawals</p>
              <h2 className="text-3xl font-bold text-red-600">
                ₦{summary.withdrawals.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Today's Bill Payments</p>
              <h2 className="text-3xl font-bold text-blue-600">
                ₦{summary.bills.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Customer Charges</p>
              <h2 className="text-3xl font-bold">
                ₦{summary.charges.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Provider Fees</p>
              <h2 className="text-3xl font-bold">
                ₦{summary.fees.toLocaleString()}
              </h2>
            </div>

            <div className="bg-white rounded-xl shadow p-6">
              <p className="text-gray-500">Net Profit</p>
              <h2 className="text-3xl font-bold text-green-700">
                ₦{summary.profit.toLocaleString()}
              </h2>
            </div>

          </div>

          {/* CASH SESSION */}

          <div className="mt-10 bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold mb-6">
              Cash Session Summary
            </h2>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">

              <div>
                <p className="text-gray-500">Opening Cash</p>
                <h3 className="text-2xl font-bold">
                  ₦{cashSummary.openingCash.toLocaleString()}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">Expected Cash</p>
                <h3 className="text-2xl font-bold">
                  ₦{cashSummary.expectedCash.toLocaleString()}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">Closing Cash</p>
                <h3 className="text-2xl font-bold">
                  ₦{cashSummary.closingCash.toLocaleString()}
                </h3>
              </div>

              <div>
                <p className="text-gray-500">Difference</p>

                <h3
                  className={`text-2xl font-bold ${
                    cashSummary.difference === 0
                      ? "text-green-600"
                      : "text-red-600"
                  }`}
                >
                  ₦{cashSummary.difference.toLocaleString()}
                </h3>

              </div>

            </div>

          </div>

          {/* CASHIER PERFORMANCE */}

          <div className="mt-10 bg-white rounded-xl shadow p-6">

            <h2 className="text-2xl font-bold mb-6">
              Cashier Performance
            </h2>

            <table className="w-full">

              <thead>

                <tr className="border-b">

                  <th className="text-left py-3">
                    Cashier
                  </th>

                  <th className="text-center py-3">
                    Transactions
                  </th>

                  <th className="text-right py-3">
                    Profit
                  </th>

                </tr>

              </thead>

              <tbody>

                {cashiers.map((cashier) => (

                  <tr
                    key={cashier.name}
                    className="border-b"
                  >

                    <td className="py-4">
                      {cashier.name}
                    </td>

                    <td className="text-center">
                      {cashier.transactions}
                    </td>

                    <td className="text-right font-semibold text-green-600">
                      ₦{cashier.profit.toLocaleString()}
                    </td>

                  </tr>

                ))}

              </tbody>

            </table>

          </div>

        </div>

      </div>

    </div>
  );
}