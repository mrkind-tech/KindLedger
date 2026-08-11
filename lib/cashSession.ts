import { supabase } from "@/lib/supabase";

export async function getOpenCashSession(cashierId: string) {
  const { data, error } = await supabase
    .from("cash_sessions")
    .select("*")
    .eq("cashier_id", cashierId)
    .eq("status", "OPEN")
    .maybeSingle();

  if (error) throw error;

  return data;
}