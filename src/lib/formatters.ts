export function formatCurrency(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "";
  return value.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

export function formatPercentage(value: number | null | undefined): string {
  if (value == null || !Number.isFinite(value)) return "";
  const formatted = value.toLocaleString("pt-BR", {
    maximumFractionDigits: value % 1 ? 2 : 0,
  });
  return `${formatted}%`;
}
