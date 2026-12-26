import type {
  StockAdjustment,
  TradeTransaction,
  Transaction,
} from "../types/ledger";
import type { CurrencyCode } from "../data/currencies";
import { isCurrencyCode } from "../data/currencies";
import { normalizeDate } from "./ledger";

export type LedgerBackup = {
  transactions: Transaction[];
  minimumStockLevels: Record<string, number>;
  businessName?: string;
  currency?: CurrencyCode;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isPositiveNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value) && value > 0;
}

export function parseLedgerTransaction(value: unknown): Transaction | null {
  if (
    !isRecord(value) ||
    typeof value.id !== "string" ||
    !value.id.trim() ||
    typeof value.date !== "string" ||
    typeof value.item !== "string" ||
    !value.item.trim()
  ) {
    return null;
  }

  const legacy = "quantityKg" in value;
  const quantity = legacy ? value.quantityKg : value.quantity;
  if (!isPositiveNumber(quantity)) return null;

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
      quantity,
      direction: value.direction,
      reason: value.reason.trim(),
    };
    return adjustment;
  }

  if (value.type !== "purchase" && value.type !== "sale") {
    return null;
  }

  const ratePerUnit = legacy
    ? isPositiveNumber(value.ratePer40)
      ? value.ratePer40 / 40
      : null
    : isPositiveNumber(value.ratePerUnit)
      ? value.ratePerUnit
      : null;
  const ratePer10Units = legacy
    ? isPositiveNumber(value.ratePer40)
      ? value.ratePer40 / 4
      : null
    : isPositiveNumber(value.ratePer10Units)
      ? value.ratePer10Units
      : null;
  const ratePer100Units = legacy
    ? isPositiveNumber(value.ratePer100)
      ? value.ratePer100
      : null
    : isPositiveNumber(value.ratePer100Units)
      ? value.ratePer100Units
      : null;
  if (
    ratePerUnit === null ||
    ratePer10Units === null ||
    ratePer100Units === null ||
    !isPositiveNumber(value.amount)
  ) {
    return null;
  }

  const transaction: TradeTransaction = {
    id: value.id,
    date,
    item: value.item.trim(),
    type: value.type,
    quantity,
    ratePerUnit,
    ratePer10Units,
    ratePer100Units,
    amount: value.amount,
  };
  return transaction;
}

function parseTransactionList(value: unknown): Transaction[] {
  if (!Array.isArray(value) || value.length > 100_000) {
    throw new Error("Backup contains an invalid transaction list.");
  }
  const transactions = value.map(parseLedgerTransaction);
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
  return validTransactions;
}

export function parseStoredTransactions(json: string): Transaction[] {
  return parseTransactionList(JSON.parse(json) as unknown);
}

export function parseLedgerBackup(json: string): LedgerBackup {
  const value: unknown = JSON.parse(json);
  if (
    !isRecord(value) ||
    value.app !== "StockBook" ||
    (value.version !== 1 && value.version !== 2) ||
    !Array.isArray(value.transactions) ||
    !isRecord(value.minimumStockLevels) ||
    Object.keys(value.minimumStockLevels).length > 100_000 ||
    ("businessName" in value && typeof value.businessName !== "string") ||
    ("currency" in value && !isCurrencyCode(value.currency))
  ) {
    throw new Error("Unsupported or invalid StockBook backup.");
  }

  const validTransactions = parseTransactionList(value.transactions);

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
  if (isCurrencyCode(value.currency)) {
    backup.currency = value.currency;
  }
  return backup;
}
