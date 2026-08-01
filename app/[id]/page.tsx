"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";

export default function ReceiptPage() {
  const { id } = useParams();
  const router = useRouter();

  const [transaction, setTransaction] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadReceipt();
  }, []);

  async function loadReceipt() {
    const { data, error } = await supabase
      .from("transactions")
      .select(
        `
        *,
        channels(name)
      `
      )
      .eq("id", id)
      .single();

    if (error) {
      alert(error.message);
      return;
    }

    setTransaction(data);
    setLoading(false);

    setTimeout(() => {
      window.print();
    }, 600);
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-lg">
        Loading Receipt...
      </div>
    );
  }

  const total =
    Number(transaction.amount) +
    Number(transaction.customer_charge);

  return (
    <div className="min-h-screen bg-gray-100 py-10">

      <div
        id="receipt"
        className="max-w-sm mx-auto bg-white shadow-lg rounded-lg p-6 print:shadow-none print:max-w-full print:rounded-none"
      >

        <div className="text-center border-b pb-4">

          <h1 className="text-2xl font-bold">
            KIND STORE POS
          </h1>

          <p className="text-sm text-gray-500">
            Fast • Secure • Reliable
          </p>

        </div>

        <div className="mt-6 space-y-3 text-sm">

          <div className="flex justify-between">
            <span>Receipt No.</span>
            <strong>{transaction.receipt_number}</strong>
          </div>

          <div className="flex justify-between">
            <span>Customer</span>
            <strong>{transaction.customer_name}</strong>
          </div>

          <div className="flex justify-between">
            <span>Transaction</span>
            <strong>{transaction.transaction_type}</strong>
          </div>
          {transaction.transaction_type === "Bill Payment" && (
  <div className="flex justify-between">
    <span>Bill Type</span>
    <strong>{transaction.bill_type}</strong>
  </div>
)}

          <div className="flex justify-between">
            <span>Channel</span>
            <strong>
              {transaction.channels?.[0]?.name ?? "-"}
            </strong>
          </div>

          <hr />

          <div className="flex justify-between">
            <span>Amount</span>
            <strong>
              ₦{Number(transaction.amount).toLocaleString()}
            </strong>
          </div>

          <div className="flex justify-between">
            <span>Customer Charge</span>
            <strong>
              ₦{Number(
                transaction.customer_charge
              ).toLocaleString()}
            </strong>
          </div>

          <div className="flex justify-between">
            <span>Provider Fee</span>
            <strong>
              ₦{Number(
                transaction.provider_fee
              ).toLocaleString()}
            </strong>
          </div>

          <hr />

          <div className="flex justify-between text-lg font-bold">
            <span>Total Paid</span>
            <span>
              ₦{total.toLocaleString()}
            </span>
          </div>

          <hr />

          <div className="flex justify-between">
            <span>Date</span>

            <strong>
              {new Date(
                transaction.created_at
              ).toLocaleDateString()}
            </strong>
          </div>

          <div className="flex justify-between">
            <span>Time</span>

            <strong>
              {new Date(
                transaction.created_at
              ).toLocaleTimeString()}
            </strong>
          </div>

          <div className="flex justify-between">
            <span>Served By</span>

            <strong>Admin</strong>
          </div>

        </div>

        <div className="text-center mt-8 border-t pt-5">

          <p className="font-semibold">
            Thank You For Your Patronage
          </p>

          <p className="text-xs text-gray-500 mt-2">
            Powered by KindLedger POS
          </p>

        </div>

      </div>

      <div className="flex justify-center gap-4 mt-8 print:hidden">

        <button
          onClick={() => window.print()}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg"
        >
          🖨 Print Receipt
        </button>

        <button
          onClick={() => router.push("/dashboard")}
          className="bg-gray-800 text-white px-6 py-3 rounded-lg"
        >
          Dashboard
        </button>

      </div>

      <style jsx global>{`
        @media print {
          body {
            background: white;
          }

          button {
            display: none;
          }

          @page {
            size: 80mm auto;
            margin: 5mm;
          }
        }
      `}</style>

    </div>
  );
}