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

    // Records
    { name: "Transactions", href: "/transactions", roles: ["ADMIN", "MANAGER", "CASHIER"] },
    { name: "Reports", href: "/reports", roles: ["ADMIN", "MANAGER"] },

    // Admin Only
    { name: "Users", href: "/users", roles: ["ADMIN"] },
    { name: "Settings", href: "/settings", roles: ["ADMIN"] },
  ];

  return (
    <aside className="w-full shrink-0 bg-red-700 text-white md:min-h-screen md:w-64">
      <div className="p-4 text-xl font-bold border-b border-red-500 md:p-6 md:text-2xl">
        KindLedger
      </div>

      <nav className="flex gap-1 overflow-x-auto px-2 py-2 whitespace-nowrap md:mt-4 md:block md:px-0 md:py-0">
        {menu
          .filter((item) => role && item.roles.includes(role))
          .map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className={`inline-block px-4 py-3 text-sm transition md:block md:px-6 md:py-4 md:text-base ${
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
