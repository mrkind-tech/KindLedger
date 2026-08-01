"use client";

import { useEffect, useState } from "react";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

type Transaction = {
  id: number;
  customer_name: string;
  transaction_type: string;
  amount: number;
  profit: number;
  created_at: string;
};

export default function DashboardPage() {

  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState({
    transactions: 0,
    deposits: 0,
    withdrawals: 0,
    bills: 0,
    charges: 0,
    fees: 0,
    profit: 0,
    cashDrawer: 0,
    sessionOpen: false,
  });

  const [recentTransactions, setRecentTransactions] = useState<Transaction[]>([]);

  const [cashSummary, setCashSummary] = useState({
    openingCash: 0,
    expectedCash: 0,
    actualCash: 0,
    difference: 0,
  });

  const [cashiers, setCashiers] = useState<any[]>([]);

  useEffect(() => {
    loadDashboard();
  }, []);

  async function loadDashboard() {

    setLoading(true);

    await Promise.all([
      loadSummary(),
      loadRecentTransactions(),
      loadCashSummary(),
      loadCashiers(),
    ]);

    setLoading(false);
  }

  async function loadSummary() {

    const today = new Date().toISOString().split("T")[0];

    const { data } = await supabase
      .from("transactions")
      .select("*")
      .gte("created_at", `${today}T00:00:00`)
      .lte("created_at", `${today}T23:59:59`);

    const { data: session } = await supabase
      .from("cash_sessions")
      .select("*")
      .eq("status","OPEN")
      .maybeSingle();

    let deposits = 0;
    let withdrawals = 0;
    let bills = 0;
    let charges = 0;
    let fees = 0;

    data?.forEach((t:any)=>{

      if(t.transaction_type==="Deposit")
        deposits+=Number(t.amount);

      if(t.transaction_type==="Withdrawal")
        withdrawals+=Number(t.amount);

      if(t.transaction_type==="Bill Payment")
        bills+=Number(t.amount);

      charges+=Number(t.customer_charge||0);
      fees+=Number(t.provider_fee||0);

    });

    setStats({

      transactions:data?.length||0,

      deposits,

      withdrawals,

      bills,

      charges,

      fees,

      profit:charges-fees,

      cashDrawer:Number(session?.opening_cash||0),

      sessionOpen:!!session

    });

  }

  async function loadRecentTransactions(){

    const {data}=await supabase
      .from("transactions")
      .select("*")
      .order("created_at",{ascending:false})
      .limit(10);

    setRecentTransactions(data||[]);

  }

  async function loadCashSummary(){

    const {data}=await supabase
      .from("cash_sessions")
      .select("*")
      .order("opened_at",{ascending:false})
      .limit(1)
      .single();

    if(!data) return;

    setCashSummary({

      openingCash:Number(data.opening_cash||0),

      expectedCash:Number(data.expected_cash||0),

      actualCash:Number(data.closing_cash||0),

      difference:Number(data.difference||0)

    });

  }

  async function loadCashiers(){

    const {data}=await supabase
      .from("transactions")
      .select(`
        profit,
        profiles:cashier_id(full_name)
      `);

    const grouped:any={};

    data?.forEach((t:any)=>{

      const name=t.profiles?.full_name||"Unknown";

      if(!grouped[name]){

        grouped[name]={
          transactions:0,
          profit:0
        };

      }

      grouped[name].transactions++;

      grouped[name].profit+=Number(t.profit||0);

    });

    setCashiers(

      Object.entries(grouped).map(([name,value]:any)=>({

        name,

        ...value

      }))

    );

  }

  if(loading){

    return <div className="p-10">Loading Dashboard...</div>;

  }

  return(

<div className="flex bg-gray-100 min-h-screen">

<Sidebar/>

<div className="flex-1">

<Header/>

<div className="p-8">

<h1 className="text-3xl font-bold mb-8">

Dashboard

</h1>

<div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Transactions Today</p>
<h2 className="text-4xl font-bold">{stats.transactions}</h2>
</div>

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Deposits</p>
<h2 className="text-4xl font-bold text-green-600">
₦{stats.deposits.toLocaleString()}
</h2>
</div>

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Withdrawals</p>
<h2 className="text-4xl font-bold text-red-600">
₦{stats.withdrawals.toLocaleString()}
</h2>
</div>

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Today's Profit</p>
<h2 className="text-4xl font-bold text-green-700">
₦{stats.profit.toLocaleString()}
</h2>
</div>

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Cash Drawer</p>
<h2 className="text-3xl font-bold">
₦{stats.cashDrawer.toLocaleString()}
</h2>
</div>

<div className="bg-white rounded-xl shadow p-6">
<p className="text-gray-500">Cash Session</p>

<h2
className={`text-3xl font-bold ${
stats.sessionOpen
?"text-green-600"
:"text-red-600"
}`}
>

{stats.sessionOpen?"OPEN":"CLOSED"}

</h2>

</div>

</div>

{/* CASH SESSION SUMMARY */}

<div className="mt-10 bg-white rounded-xl shadow p-6">

  <div className="flex items-center justify-between mb-6">

    <h2 className="text-2xl font-bold">
      Cash Session Summary
    </h2>

    <span
      className={`px-4 py-2 rounded-full text-sm font-semibold ${
        stats.sessionOpen
          ? "bg-green-100 text-green-700"
          : "bg-red-100 text-red-700"
      }`}
    >
      {stats.sessionOpen ? "Session Open" : "Session Closed"}
    </span>

  </div>

  <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Opening Cash
      </p>

      <h3 className="text-3xl font-bold mt-2">
        ₦{cashSummary.openingCash.toLocaleString()}
      </h3>

    </div>

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Expected Cash
      </p>

      <h3 className="text-3xl font-bold mt-2">
        ₦{cashSummary.expectedCash.toLocaleString()}
      </h3>

    </div>

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Actual Cash
      </p>

      <h3 className="text-3xl font-bold mt-2 text-green-600">
        ₦{cashSummary.actualCash.toLocaleString()}
      </h3>

    </div>

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Difference
      </p>

      <h3
        className={`text-3xl font-bold mt-2 ${
          cashSummary.difference === 0
            ? "text-green-600"
            : cashSummary.difference < 0
            ? "text-red-600"
            : "text-blue-600"
        }`}
      >
        ₦{cashSummary.difference.toLocaleString()}
      </h3>

    </div>

  </div>

</div>

{/* CASHIER PERFORMANCE */}

<div className="mt-10 bg-white rounded-xl shadow p-6">

  <div className="flex justify-between items-center mb-6">

    <h2 className="text-2xl font-bold">
      Cashier Performance
    </h2>

    <span className="text-gray-500">
      Today's Ranking
    </span>

  </div>

  <table className="w-full">

    <thead>

      <tr className="border-b">

        <th className="text-left py-4">
          Cashier
        </th>

        <th className="text-center py-4">
          Transactions
        </th>

        <th className="text-right py-4">
          Profit
        </th>

      </tr>

    </thead>

    <tbody>

      {cashiers.length === 0 ? (

        <tr>

          <td
            colSpan={3}
            className="text-center py-10 text-gray-500"
          >

            No cashier activity yet.

          </td>

        </tr>

      ) : (

        cashiers
          .sort((a, b) => b.profit - a.profit)
          .map((cashier) => (

            <tr
              key={cashier.name}
              className="border-b hover:bg-gray-50"
            >

              <td className="py-4 font-medium">

                {cashier.name}

              </td>

              <td className="text-center">

                {cashier.transactions}

              </td>

              <td className="text-right font-bold text-green-600">

                ₦{cashier.profit.toLocaleString()}

              </td>

            </tr>

          ))

      )}

    </tbody>

  </table>

</div>

{/* ALERTS */}

<div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">

  <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">

    <h3 className="font-bold text-yellow-700 mb-2">

      Cash Difference

    </h3>

    <p className="text-gray-700">

      {cashSummary.difference === 0
        ? "Cash balances correctly."
        : "Cash reconciliation requires attention."}

    </p>

  </div>

  <div className="bg-blue-50 border border-blue-200 rounded-xl p-6">

    <h3 className="font-bold text-blue-700 mb-2">

      Business Status

    </h3>

    <p className="text-gray-700">

      {stats.sessionOpen
        ? "Business is currently operating."
        : "No active cash session."}

    </p>

  </div>

</div>
{/* RECENT TRANSACTIONS */}

<div className="mt-10 bg-white rounded-xl shadow p-6">

  <div className="flex justify-between items-center mb-6">

    <h2 className="text-2xl font-bold">
      Recent Transactions
    </h2>

    <button
      onClick={() => window.location.href="/transactions"}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
    >
      View All
    </button>

  </div>

  <table className="w-full">

    <thead>

      <tr className="border-b">

        <th className="text-left py-3">
          Customer
        </th>

        <th className="text-left py-3">
          Type
        </th>

        <th className="text-right py-3">
          Amount
        </th>

        <th className="text-right py-3">
          Profit
        </th>

      </tr>

    </thead>

    <tbody>

      {recentTransactions.length === 0 ? (

        <tr>

          <td
            colSpan={4}
            className="text-center py-10 text-gray-500"
          >
            No transactions yet.
          </td>

        </tr>

      ) : (

        recentTransactions.map((transaction) => (

          <tr
            key={transaction.id}
            className="border-b hover:bg-gray-50"
          >

            <td className="py-4">
              {transaction.customer_name}
            </td>

            <td>

              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold

                ${
                  transaction.transaction_type==="Deposit"
                  ? "bg-green-100 text-green-700"

                  : transaction.transaction_type==="Withdrawal"

                  ? "bg-red-100 text-red-700"

                  : "bg-blue-100 text-blue-700"

                }`}
              >

                {transaction.transaction_type}

              </span>

            </td>

            <td className="text-right">

              ₦{Number(transaction.amount).toLocaleString()}

            </td>

            <td className="text-right font-semibold text-green-600">

              ₦{Number(transaction.profit||0).toLocaleString()}

            </td>

          </tr>

        ))

      )}

    </tbody>

  </table>

</div>

{/* QUICK ACTIONS */}

<div className="mt-10">

<h2 className="text-2xl font-bold mb-6">

Quick Actions

</h2>

<div className="grid grid-cols-2 md:grid-cols-4 gap-5">

<button
onClick={()=>window.location.href="/deposit"}
className="bg-green-600 hover:bg-green-700 rounded-xl text-white p-6 text-lg font-semibold"
>

New Deposit

</button>

<button
onClick={()=>window.location.href="/withdrawal"}
className="bg-red-600 hover:bg-red-700 rounded-xl text-white p-6 text-lg font-semibold"
>

New Withdrawal

</button>

<button
onClick={()=>window.location.href="/bill-payment"}
className="bg-blue-600 hover:bg-blue-700 rounded-xl text-white p-6 text-lg font-semibold"
>

Bill Payment

</button>

<button
onClick={()=>window.location.href="/transactions"}
className="bg-gray-700 hover:bg-black rounded-xl text-white p-6 text-lg font-semibold"
>

Transactions

</button>

</div>

</div>

{/* BUSINESS INSIGHTS */}

<div className="mt-10 grid grid-cols-1 lg:grid-cols-3 gap-6">

<div className="bg-white rounded-xl shadow p-6">

<h3 className="text-xl font-bold mb-4">

Business Insights

</h3>

<div className="space-y-3">

<div className="flex justify-between">

<span>Total Customer Charges</span>

<strong>

₦{stats.charges.toLocaleString()}

</strong>

</div>

<div className="flex justify-between">

<span>Total Provider Fees</span>

<strong>

₦{stats.fees.toLocaleString()}

</strong>

</div>

<div className="flex justify-between">

<span>Net Profit</span>

<strong className="text-green-600">

₦{stats.profit.toLocaleString()}

</strong>

</div>

</div>

</div>

<div className="bg-white rounded-xl shadow p-6">

<h3 className="text-xl font-bold mb-4">

Today's Activity

</h3>

<p className="text-gray-500">

Transactions Processed

</p>

<h2 className="text-5xl font-bold mt-3">

{stats.transactions}

</h2>

</div>

<div className="bg-white rounded-xl shadow p-6">

<h3 className="text-xl font-bold mb-4">

Best Cashier

</h3>

{

cashiers.length>0 ?

<>

<h2 className="text-3xl font-bold">

{

cashiers.sort(

(a,b)=>b.profit-a.profit

)[0].name

}

</h2>

<p className="text-green-600 mt-3 font-semibold">

₦{

cashiers.sort(

(a,b)=>b.profit-a.profit

)[0].profit.toLocaleString()

}

Profit

</p>

</>

:

<p>No Activity</p>

}

</div>

</div>
{/* SYSTEM STATUS */}

<div className="mt-10 bg-white rounded-xl shadow p-6">

  <h2 className="text-2xl font-bold mb-6">
    System Status
  </h2>

  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Cash Session
      </p>

      <h3
        className={`text-2xl font-bold mt-2 ${
          stats.sessionOpen
            ? "text-green-600"
            : "text-red-600"
        }`}
      >
        {stats.sessionOpen ? "OPEN" : "CLOSED"}
      </h3>

    </div>

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Cash Difference
      </p>

      <h3
        className={`text-2xl font-bold mt-2 ${
          cashSummary.difference === 0
            ? "text-green-600"
            : "text-red-600"
        }`}
      >
        ₦{cashSummary.difference.toLocaleString()}
      </h3>

    </div>

    <div className="border rounded-xl p-5">

      <p className="text-gray-500">
        Overall Status
      </p>

      <h3 className="text-2xl font-bold mt-2 text-green-600">
        Healthy
      </h3>

    </div>

  </div>

</div>

{/* FOOTER */}

<div className="mt-10 text-center text-gray-500 text-sm">

  KindLedger POS Management System

  <br />

  Dashboard updates automatically whenever the page is refreshed.

</div>

</div>

</div>

</div>

);
}
