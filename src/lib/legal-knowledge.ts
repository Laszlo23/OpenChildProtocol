/** Client-side Rechtsraum-Erkennung (spiegelt backend/shared/legal-knowledge.ts). */

export type CountryCode = "AT" | "DE" | "CH";

export const COUNTRY_LABELS: Record<CountryCode, string> = {
  AT: "Österreich",
  DE: "Deutschland",
  CH: "Schweiz",
};

export function detectCountryFromRegion(region?: string): CountryCode {
  if (!region) return "AT";
  const r = region.toLowerCase();
  if (r.includes("deutsch") || r.includes("bayern") || r.includes("berlin")) return "DE";
  if (r.includes("schweiz") || r.includes("zürich") || r.includes("bern")) return "CH";
  return "AT";
}
