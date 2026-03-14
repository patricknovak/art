export function formatCurrency(
  amount: number | null | undefined,
  currency: string = "CAD"
): string {
  if (amount == null) return "N/A";
  return new Intl.NumberFormat("en-CA", {
    style: "currency",
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatCompactCurrency(
  amount: number | null | undefined,
  currency: string = "CAD"
): string {
  if (amount == null) return "N/A";
  if (amount >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(1)}M`;
  }
  if (amount >= 1_000) {
    return `$${(amount / 1_000).toFixed(0)}K`;
  }
  return formatCurrency(amount, currency);
}
