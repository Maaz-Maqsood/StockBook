import type { Transaction } from "../types/ledger";
import type { CurrencyCode } from "../data/currencies";
import { createExportFilename } from "./exportFilename";
import { saveFile } from "./saveFile";

type ExportFormat = "csv" | "json";

function escapeCsv(value: string | number) {
  const text = String(value);
  return `"${text.replace(/"/g, '""')}"`;
}

export async function exportLedger(
  format: ExportFormat,
  transactions: Transaction[],
  minimumLevels: Record<string, number>,
  businessName: string,
  currency: CurrencyCode,
) {
  const exportDate = new Date().toISOString().slice(0, 10);
  if (format === "csv") {
    const rows = [
      [
        "Date",
        "Type",
        "Product",
        "Quantity (units)",
        `Rate / unit (${currency})`,
        `Rate / 10 units (${currency})`,
        `Rate / 100 units (${currency})`,
        `Total (${currency})`,
        "Adjustment direction",
        "Reason",
      ],
      ...transactions.map((entry) =>
        entry.type === "adjustment"
          ? [
              entry.date,
              entry.type,
              entry.item,
              entry.quantity,
              "",
              "",
              "",
              "",
              entry.direction,
              entry.reason,
            ]
          : [
              entry.date,
              entry.type,
              entry.item,
              entry.quantity,
              entry.ratePerUnit,
              entry.ratePer10Units,
              entry.ratePer100Units,
              entry.amount,
              "",
              "",
            ],
      ),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    const filename = createExportFilename(
      "Ledger",
      businessName,
      exportDate,
      "csv",
    );
    await saveFile(filename, csv, "text/csv");
    return;
  }

  const backup = JSON.stringify(
    {
      app: "StockBook",
      version: 2,
      exportedAt: new Date().toISOString(),
      businessName,
      currency,
      transactions,
      minimumStockLevels: minimumLevels,
    },
    null,
    2,
  );
  const filename = createExportFilename(
    "Backup",
    businessName,
    exportDate,
    "json",
  );
  await saveFile(filename, backup, "application/json");
}
