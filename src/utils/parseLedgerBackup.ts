import type {
  StockAdjustment,
  TradeTransaction,
  Transaction,
} from "../types/ledger";
import { normalizeDate } from "./ledger";

export type LedgerBackup = {
  transactions: Transaction[];
  minimumStockLevels: Record<string, number>;
  businessName?: string;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

function parseTransaction(value: unknown): Transaction | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.date !== "string" ||
    typeof value.item !== "string" ||
    !value.item.trim() ||
    !isPositiveNumber(value.quantityKg)
  ) {
    return null;
  }

  const date = normalizeDate(value.date);
  if (!date) return null;

  if (value.type === "adjustment") {
    if (
      (value.direction !== "increase" && value.direction !== "decrease") ||
      typeof value.reason !== "string" ||
      !value.reason.trim() ||
      value.reason.trim().length > 120
    ) {
      return null;
    }

    const adjustment: StockAdjustment = {
      id: value.id,
      date,
      item: value.item.trim(),
      type: "adjustment",
      quantityKg: value.quantityKg,
      direction: value.direction,
      reason: value.reason.trim(),
    };
    return adjustment;
  }

  if (
    (value.type !== "purchase" && value.type !== "sale") ||
    !isPositiveNumber(value.ratePer40) ||
    !isPositiveNumber(value.ratePer100) ||
    !isPositiveNumber(value.amount)
  ) {
    return null;
  }

  const transaction: TradeTransaction = {
    id: value.id,
    date,
    item: value.item.trim(),
    type: value.type,
    quantityKg: value.quantityKg,
    ratePer40: value.ratePer40,
    ratePer100: value.ratePer100,
    amount: value.amount,
  };
  return transaction;
}

export function parseLedgerBackup(json: string): LedgerBackup {
  const value: unknown = JSON.parse(json);
  if (
    !isRecord(value) ||
    value.app !== "StockBook" ||
    value.version !== 1 ||
    !Array.isArray(value.transactions) ||
    value.transactions.length > 100_000 ||
    !isRecord(value.minimumStockLevels) ||
    Object.keys(value.minimumStockLevels).length > 100_000 ||
    ("businessName" in value && typeof value.businessName !== "string")
  ) {
    throw new Error("Unsupported or invalid StockBook backup.");
  }

  const transactions = value.transactions.map(parseTransaction);
  if (!transactions.every((transaction) => transaction !== null)) {
    throw new Error("Backup contains an invalid transaction.");
  }

  const validTransactions = transactions.filter(
    (transaction): transaction is Transaction => transaction !== null,
  );
  if (
    new Set(validTransactions.map((transaction) => transaction.id)).size !==
    validTransactions.length
  ) {
    throw new Error("Backup contains duplicate transaction IDs.");
  }

  const minimumStockLevels: [string, number][] = [];
  for (const [key, level] of Object.entries(value.minimumStockLevels)) {
    if (
      !key.trim() ||
      typeof level !== "number" ||
      !Number.isFinite(level) ||
      level < 0
    ) {
      throw new Error("Backup contains invalid stock alert levels.");
    }
    minimumStockLevels.push([key, level]);
  }

  const backup: LedgerBackup = {
    transactions: validTransactions,
    minimumStockLevels: Object.fromEntries(minimumStockLevels),
  };
  if (typeof value.businessName === "string") {
    const businessName = value.businessName.trim();
    if (businessName.length > 60) {
      throw new Error("Backup contains an invalid business name.");
    }
    backup.businessName = businessName;
  }
  return backup;
}
