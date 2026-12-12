const numberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const axisNumberFormatter = new Intl.NumberFormat('en-US', {
  minimumFractionDigits: 0,
  maximumFractionDigits: 1,
});

export function formatMoney(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  return `${sign}$${numberFormatter.format(Math.abs(amount))}`;
}

export function formatCurrencyAxis(value) {
  const amount = Number(value) || 0;
  const sign = amount < 0 ? '-' : '';
  const absolute = Math.abs(amount);

  if (absolute >= 1000) {
    return `${sign}$${axisNumberFormatter.format(absolute / 1000)}k`;
  }

  return `${sign}$${axisNumberFormatter.format(absolute)}`;
}
