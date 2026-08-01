export type FeeRule = {
  rule_type: string;
  min_amount: number;
  max_amount: number;
  percentage: number | null;
  fixed_fee: number | null;
  cap_amount: number | null;
};

export function calculateFee(
  amount: number,
  rules: FeeRule[]
): number {
  const rule = rules.find(
    (r) =>
      amount >= Number(r.min_amount) &&
      amount <= Number(r.max_amount)
  );

  if (!rule) return 0;

  if (rule.rule_type === "fixed") {
    return Number(rule.fixed_fee);
  }

  if (rule.rule_type === "percentage") {
    let fee =
      (amount * Number(rule.percentage)) / 100;

    if (
      rule.cap_amount !== null &&
      fee > Number(rule.cap_amount)
    ) {
      fee = Number(rule.cap_amount);
    }

    return fee;
  }

  return 0;
}