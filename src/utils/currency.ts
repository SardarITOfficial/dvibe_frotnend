export const CVE_PER_EUR = 110.265;

export function convertCveToEur(cve: number): number {
  return Math.round((cve / CVE_PER_EUR) * 100) / 100;
}