export type ExportFileKind = "Report" | "Ledger" | "Backup";
type ExportExtension = {
  Report: "pdf";
  Ledger: "csv";
  Backup: "json";
};

export function createExportFilename<TKind extends ExportFileKind>(
  kind: TKind,
  businessName: string,
  identifier: string,
  extension: ExportExtension[TKind],
) {
  const businessSlug = businessName
    .normalize("NFKC")
    .replace(/[\u0000-\u001f<>:"/\\|?*]/g, "")
    .trim()
    .replace(/\s+/g, "_")
    .replace(/_+/g, "_")
    .replace(/^_+|_+$/g, "")
    .replace(/^\.+|\.+$/g, "")
    .slice(0, 48)
    .replace(/^_+|_+$/g, "");
  const safeBusinessName = businessSlug || "Business";
  const safeIdentifier = identifier.replace(/[^a-zA-Z0-9_-]/g, "-");
  if (!safeIdentifier) {
    throw new Error("An export filename requires a date or period.");
  }
  return `StockBook_${safeBusinessName}_${kind}_${safeIdentifier}.${extension}`;
}
