import type {
  SalePriceItem,
  StockItem,
  TradeTransaction,
  Transaction,
} from "../types/ledger";

export const STORAGE_KEY = "@stock_ledger_transactions";
export const LANGUAGE_KEY = "@stock_ledger_language";
export const LOW_STOCK_KEY = "@stock_ledger_low_stock_levels";
export const THEME_KEY = "@stock_ledger_theme";
export const BUSINESS_NAME_KEY = "@stock_ledger_business_name";

export const seedTransactions: Transaction[] = [
  {
    id: "seed-cotton",
    date: "2026-12-24",
    item: "Cotton",
    type: "purchase",
    quantityKg: 1127,
    ratePer40: 9500,
    ratePer100: 23750,
    amount: 267662.25,
  },
  {
    id: "seed-wheat",
    date: "2026-12-23",
    item: "Wheat",
    type: "purchase",
    quantityKg: 1000,
    ratePer40: 3500,
    ratePer100: 8750,
    amount: 87500,
  },
];

export const quantityOptions = [
  { label: "KG", factor: 1 },
  { label: "Maund (40 KG)", factor: 40 },
  { label: "100 KG bag", factor: 100 },
];

export function formatPKR(value: number) {
  return `\u2066Rs. ${Math.round(value).toLocaleString("en-PK")}\u2069`;
}

export function formatNumber(value: number, digits = 1) {
  const formatted = value.toLocaleString("en-PK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `\u2066${formatted}\u2069`;
}

export function formatDisplayDate(value: string, short = false) {
  const [year, month, day] = value.split("-");
  const formatted = short ? `${day}/${month}` : `${day}/${month}/${year}`;
  return `\u2066${formatted}\u2069`;
}

export function formatInputDate(value: string) {
  const [year, month, day] = value.split("-");
  return `${day}/${month}/${year}`;
}

export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function normalizeDate(value: string) {
  const input = value.trim();
  const match = input.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const iso = match
    ? `${match[3]}-${match[2].padStart(2, "0")}-${match[1].padStart(2, "0")}`
    : input;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(iso)) return null;
  const parsed = new Date(`${iso}T00:00:00Z`);
  return Number.isNaN(parsed.getTime()) ||
    parsed.toISOString().slice(0, 10) !== iso
    ? null
    : iso;
}

export function getStockOnDate(
  transactions: Transaction[],
  item: string,
  date: string,
  excludeId?: string,
) {
  const normalizedItem = item.trim().toLowerCase();
  return transactions.reduce((quantity, transaction) => {
    if (
      transaction.id === excludeId ||
      transaction.item.trim().toLowerCase() !== normalizedItem ||
      transaction.date > date
    ) {
      return quantity;
    }
    if (transaction.type === "purchase") return quantity + transaction.quantityKg;
    if (transaction.type === "sale") return quantity - transaction.quantityKg;
    return (
      quantity +
      (transaction.direction === "increase"
        ? transaction.quantityKg
        : -transaction.quantityKg)
    );
  }, 0);
}

export function calculateStock(
  transactions: Transaction[],
  includeEmpty = false,
): StockItem[] {
  const stock = new Map<string, StockItem>();
  [...transactions]
    .sort((a, b) => `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`))
    .forEach((transaction) => {
      const key = transaction.item.trim().toLowerCase();
      if (!key) return;
      const current = stock.get(key) || {
        item: transaction.item.trim(),
        quantityKg: 0,
        averagePerKg: 0,
      };

      if (transaction.type === "purchase") {
        const totalKg = current.quantityKg + transaction.quantityKg;
        current.averagePerKg =
          totalKg > 0
            ? (current.quantityKg * current.averagePerKg +
                transaction.quantityKg * (transaction.ratePer40 / 40)) /
              totalKg
            : 0;
        current.quantityKg = totalKg;
      } else if (transaction.type === "adjustment") {
        current.quantityKg = Math.max(
          0,
          current.quantityKg +
            (transaction.direction === "increase"
              ? transaction.quantityKg
              : -transaction.quantityKg),
        );
        if (current.quantityKg === 0) current.averagePerKg = 0;
      } else {
        current.quantityKg = Math.max(
          0,
          current.quantityKg - transaction.quantityKg,
        );
        if (current.quantityKg === 0) current.averagePerKg = 0;
      }
      stock.set(key, current);
    });

  return includeEmpty
    ? Array.from(stock.values())
    : Array.from(stock.values()).filter((item) => item.quantityKg > 0);
}

export function calculateSalePriceIndex(
  transactions: Transaction[],
): SalePriceItem[] {
  const items = new Map<
    string,
    {
      item: string;
      totalKg: number;
      totalAmount: number;
      previousRatePer40: number | null;
      records: SalePriceItem["records"];
    }
  >();

  transactions
    .filter((transaction) => transaction.type === "sale")
    .sort((a, b) => `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`))
    .forEach((transaction) => {
      const key = transaction.item.trim().toLowerCase();
      const item = items.get(key) || {
        item: transaction.item.trim(),
        totalKg: 0,
        totalAmount: 0,
        previousRatePer40: null,
        records: [],
      };
      item.records.push({
        id: transaction.id,
        date: transaction.date,
        ratePer40: transaction.ratePer40,
        changePer40:
          item.previousRatePer40 === null
            ? null
            : transaction.ratePer40 - item.previousRatePer40,
      });
      item.previousRatePer40 = transaction.ratePer40;
      item.totalKg += transaction.quantityKg;
      item.totalAmount += transaction.quantityKg * (transaction.ratePer40 / 40);
      items.set(key, item);
    });

  return Array.from(items.values())
    .map((item) => ({
      item: item.item,
      totalKg: item.totalKg,
      averageRatePer40: (item.totalAmount / item.totalKg) * 40,
      records: [...item.records].reverse(),
    }))
    .sort((a, b) => a.item.localeCompare(b.item));
}

export function calculateSaleProfit(
  transaction: TradeTransaction,
  transactions: Transaction[],
) {
  const before = [...transactions]
    .sort((a, b) => `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`))
    .filter(
      (entry) =>
        `${entry.date}-${entry.id}` <= `${transaction.date}-${transaction.id}`,
    );

  let quantity = 0;
  let average = 0;
  before.forEach((entry) => {
    if (entry.item.toLowerCase() !== transaction.item.toLowerCase()) return;
    if (entry.type === "purchase") {
      const oldValue = quantity * average;
      quantity += entry.quantityKg;
      average = quantity
        ? (oldValue + entry.quantityKg * (entry.ratePer40 / 40)) / quantity
        : 0;
    } else if (entry.type === "adjustment") {
      quantity = Math.max(
        0,
        quantity +
          (entry.direction === "increase"
            ? entry.quantityKg
            : -entry.quantityKg),
      );
      if (quantity === 0) average = 0;
    } else {
      quantity = Math.max(0, quantity - entry.quantityKg);
    }
  });
  return (transaction.ratePer40 / 40 - average) * transaction.quantityKg;
}
