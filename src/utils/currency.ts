export const CVE_PER_EUR = 110.265;

export function convertCveToEur(cve: number): number {
  return Math.round((cve / CVE_PER_EUR) * 100) / 100;
}

export function parseCvePrice(price: string): number | null {
  const match = /^(\d{1,3}(?:[.,\s]\d{3})+|\d+)\s*CVE$/i.exec(price.trim());

  return match ? Number(match[1].replace(/\D/g, "")) : null;
}