"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/Sidebar";
import Header from "@/components/Header";
import { supabase } from "@/lib/supabase";

export default function CashSessionsPage() {
  const [sessions, setSessions] = useState<any[]>([]);

  useEffect(() => {
    loadSessions();
  }, []);

  async function loadSessions() {
    const { data, error } = await supabase
      .from("cash_sessions")
      .select("*")
      .order("opened_at", { ascending: false });

    if (error) {
      alert(error.message);
      return;
    }

    setSessions(data || []);
  }

  return (
    <div className="flex bg-gray-100 min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Header />

        <div className="p-8">

          <h1 className="text-3xl font-bold mb-8">
            Cash Session History
          </h1>

          <div className="bg-white rounded-xl shadow overflow-hidden">

            <table className="w-full">

              <thead className="bg-gray-100">

                <tr>
                  <th className="text-left p-4">Date</th>
                  <th className="text-right p-4">Opening</th>
                  <th className="text-right p-4">Closing</th>
                  <th className="text-right p-4">Expected</th>
                  <th className="text-right p-4">Difference</th>
                  <th className="text-center p-4">Status</th>
                  <th className="text-center p-4">Action</th>
                </tr>

              </thead>

              <tbody>

                {sessions.map((session) => (

                  <tr
                    key={session.id}
                    className="border-t hover:bg-gray-50"
                  >
                    <td className="p-4">
                      {new Date(session.opened_at).toLocaleDateString()}
                    </td>

                    <td className="text-right p-4">
                      ₦{Number(session.opening_cash).toLocaleString()}
                    </td>

                    <td className="text-right p-4">
                      ₦{Number(session.closing_cash || 0).toLocaleString()}
                    </td>

                    <td className="text-right p-4">
                      ₦{Number(session.expected_cash || 0).toLocaleString()}
                    </td>

                    <td
                      className={`text-right p-4 font-semibold ${
                        Number(session.difference) < 0
                          ? "text-red-600"
                          : Number(session.difference) > 0
                          ? "text-blue-600"
                          : "text-green-600"
                      }`}
                    >
                      ₦{Number(session.difference || 0).toLocaleString()}
                    </td>

                    <td className="text-center p-4">
                      {session.status}
                    </td>

                    <td className="text-center p-4">
                      <Link
                        href={`/cash-sessions/${session.id}`}
                        className="text-blue-600 hover:underline"
                      >
                        View
                      </Link>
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