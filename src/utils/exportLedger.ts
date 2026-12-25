import type { Transaction } from "../types/ledger";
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
) {
  const stamp = new Date().toISOString().replace(/[:.]/g, "-");
  if (format === "csv") {
    const rows = [
      [
        "Date",
        "Type",
        "Item",
        "Quantity (KG)",
        "Rate / 40 KG",
        "Rate / 100 KG",
        "Total (PKR)",
        "Adjustment direction",
        "Reason",
      ],
      ...transactions.map((entry) =>
        entry.type === "adjustment"
          ? [
              entry.date,
              entry.type,
              entry.item,
              entry.quantityKg,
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
              entry.quantityKg,
              entry.ratePer40,
              entry.ratePer100,
              entry.amount,
              "",
              "",
            ],
      ),
    ];
    const csv = rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n");
    await saveFile(`stockbook-ledger-${stamp}.csv`, csv, "text/csv");
    return;
  }

  const backup = JSON.stringify(
    {
      app: "StockBook",
      version: 1,
      exportedAt: new Date().toISOString(),
      businessName,
      transactions,
      minimumStockLevels: minimumLevels,
    },
    null,
    2,
  );
  await saveFile(`stockbook-backup-${stamp}.json`, backup, "application/json");
}
