"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/components/AuthProvider";

export default function Sidebar() {
  const pathname = usePathname();
  const { profile } = useAuth();

  const role = profile?.role;

  const menu = [
    { name: "Dashboard", href: "/dashboard", roles: ["ADMIN", "MANAGER", "CASHIER"] },

   // Cash Management
{ name: "Open Cash", href: "/opening-cash", roles: ["ADMIN", "MANAGER", "CASHIER"] },

{ name: "Close Cash", href: "/closing-cash", roles: ["ADMIN", "MANAGER", "CASHIER"] },

{ name: "Cash Adjustments", href: "/cash-adjustments", roles: ["ADMIN", "MANAGER", "CASHIER"] },

{ name: "Cash Sessions", href: "/cash-sessions", roles: ["ADMIN", "MANAGER"] },
    // Transactions
    { name: "Withdrawal", href: "/withdrawal", roles: ["ADMIN", "MANAGER", "CASHIER"] },
    { name: "Deposit", href: "/deposit", roles: ["ADMIN", "MANAGER", "CASHIER"] },
    { name: "Bill Payment", href: "/bill-payment", roles: ["ADMIN", "MANAGER", "CASHIER"] },
    { name: "Transfer", href: "/transfer", roles: ["ADMIN", "MANAGER", "CASHIER"] },

    // Records
    { name: "Transactions", href: "/transactions", roles: ["ADMIN", "MANAGER", "CASHIER"] },
    { name: "Reports", href: "/reports", roles: ["ADMIN", "MANAGER"] },

    // Admin Only
    { name: "Users", href: "/users", roles: ["ADMIN"] },
    { name: "Settings", href: "/settings", roles: ["ADMIN"] },
  ];

  return (
    <aside className="w-64 min-h-screen bg-red-700 text-white">
      <div className="p-6 text-2xl font-bold border-b border-red-500">
        KindLedger
      </div>

      <nav className="mt-4">
        {menu
          .filter((item) => role && item.roles.includes(role))
          .map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`block px-6 py-4 transition ${
                pathname === item.href
                  ? "bg-white text-red-700 font-bold"
                  : "hover:bg-red-600"
              }`}
            >
              {item.name}
            </Link>
          ))}
      </nav>
    </aside>
  );
}