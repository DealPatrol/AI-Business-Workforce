export function roundMoney(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function materialShoppingUrl(description: string): string {
  return `https://www.google.com/search?tbm=shop&q=${encodeURIComponent(description)}`;
}

export function formatUsd(amount: number): string {
  return amount.toLocaleString('en-US', { style: 'currency', currency: 'USD' });
}
