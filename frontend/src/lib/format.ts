const currencyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCurrency(amount: number): string {
  return currencyFormatter.format(amount);
}

export function formatSignedCurrency(amount: number): string {
  if (amount >= 0) {
    return `+${formatCurrency(amount)}`;
  }
  return `-${formatCurrency(Math.abs(amount))}`;
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString);
  const month = new Intl.DateTimeFormat('es', { month: 'long' }).format(date);
  const capitalizedMonth = month.charAt(0).toUpperCase() + month.slice(1);
  const day = date.getUTCDate();
  const year = date.getUTCFullYear();
  return `${capitalizedMonth} ${day}, ${year}`;
}
