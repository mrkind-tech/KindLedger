import { supabase } from "@/lib/supabase";

export async function getDashboardData(cashierId: string) {
  // Get current open session
  const { data: session } = await supabase
    .from("cash_sessions")
    .select("*")
    .eq("cashier_id", cashierId)
    .eq("status", "OPEN")
    .maybeSingle();

  // No open session
  if (!session) {
    return {
      sessionOpen: false,

      openingCash: 0,
      cashDrawer: 0,
      expectedCash: 0,

      deposits: 0,
      withdrawals: 0,
      bills: 0,
      transfers: 0,

      charges: 0,
      providerFees: 0,
      profit: 0,

      transactions: [],
    };
  }

  // Get transactions for this session
  const { data: transactions } = await supabase
    .from("transactions")
    .select("*")
    .eq("session_id", session.id);

  let deposits = 0;
  let withdrawals = 0;
  let bills = 0;
  let transfers = 0;

  let charges = 0;
  let providerFees = 0;

  transactions?.forEach((t: any) => {
    switch (t.transaction_type) {
      case "Deposit":
        deposits += Number(t.amount);
        break;

      case "Withdrawal":
        withdrawals += Number(t.amount);
        break;

      case "Bill Payment":
        bills += Number(t.amount);
        break;

      case "Transfer":
        transfers += Number(t.amount);
        break;
    }

    charges += Number(t.customer_charge || 0);
    providerFees += Number(t.provider_fee || 0);
  });

  const cashDrawer =
    Number(session.opening_cash) +
    deposits +
    charges -
    withdrawals -
    bills -
    transfers;

  const expectedCash = cashDrawer;

  return {
    sessionOpen: true,

    openingCash: Number(session.opening_cash),

    cashDrawer,
    expectedCash,

    deposits,
    withdrawals,
    bills,
    transfers,

    charges,
    providerFees,

    profit: charges - providerFees,

    transactions: transactions ?? [],
  };
}