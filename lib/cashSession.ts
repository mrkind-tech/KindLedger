import { supabase } from "@/lib/supabase";

export async function getOpenCashSession() {
  const { data, error } = await supabase
    .from("cash_sessions")
    .select("*")
    .eq("status", "OPEN")
    .maybeSingle();

  if (error) throw error;

  return data;
}