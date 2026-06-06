/** Client-side document digitization helpers + fallback when Agent offline. */

const ACCEPT = ".jpg,.jpeg,.png,.pdf,image/jpeg,image/png,application/pdf";

export const DIGITIZE_ACCEPT = ACCEPT;

export function isDigitizeFile(file: File): boolean {
  const ok =
    file.type === "image/jpeg" ||
    file.type === "image/png" ||
    file.type === "application/pdf" ||
    /\.(jpe?g|png|pdf)$/i.test(file.name);
  return ok;
}

export async function fileToBase64(file: File): Promise<string> {
  const buf = await file.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary);
}

export function fallbackDigitalCopy(file: File, hint?: string): string {
  const today = new Date().toLocaleString("de-AT");
  const lines = [
    "DIGITALE ABSCHRIFT (Entwurf)",
    "════════════════════════════",
    `Quelldatei: ${file.name}`,
    `Typ: ${file.type || "unbekannt"}`,
    `Erfasst: ${today}`,
    "",
  ];
  if (hint?.trim()) {
    lines.push("Kontext / Beschreibung:", hint.trim(), "");
  }
  if (file.type.startsWith("image/")) {
    lines.push(
      "[Bilddokument]",
      "Der Agent transkribiert Fotos von Briefen, Protokollen oder handschriftlichen Notizen in lesbaren Text.",
      "Bitte Backend starten (encore run) für KI-Erkennung — oder Text manuell ergänzen.",
      "",
      "Platzhalter für erkannten Text:",
      "— [Inhalt des Dokuments wird hier eingefügt]",
    );
  } else if (file.type === "application/pdf") {
    lines.push(
      "[PDF-Dokument]",
      "PDF wird als durchsuchbare Abschrift im Vault gespeichert — Original bleibt verschlüsselt nachweisbar.",
      "",
      "Platzhalter für extrahierten Text:",
      "— [Seiteninhalt wird hier eingefügt]",
    );
  }
  lines.push("", "— End of digital copy —");
  return lines.join("\n");
}

export function digitalCopyFileName(originalName: string): string {
  const base = originalName.replace(/\.[^.]+$/, "");
  return `${base}_Abschrift.txt`;
}
