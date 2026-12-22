/** Formats an amount stored as Ethiopian santim into a readable ETB amount. */
export function formatEtb(amountSantim: number): string {
  if (!Number.isFinite(amountSantim)) {
    throw new TypeError('amountSantim must be a finite number.');
  }

  return new Intl.NumberFormat('en-ET', {
    style: 'currency',
    currency: 'ETB',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amountSantim / 100);
}
