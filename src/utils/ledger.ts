import type {
  SalePriceItem,
  StockItem,
  TradeTransaction,
  Transaction,
} from "../types/ledger";
import { currencies, type CurrencyCode } from "../data/currencies";

export const STORAGE_KEY = "@stock_ledger_transactions";
export const LANGUAGE_KEY = "@stock_ledger_language";
export const LOW_STOCK_KEY = "@stock_ledger_low_stock_levels";
export const THEME_KEY = "@stock_ledger_theme";
export const BUSINESS_NAME_KEY = "@stock_ledger_business_name";
export const CURRENCY_KEY = "@stock_ledger_currency";
export const DEFAULT_CURRENCY: CurrencyCode = "PKR";

export const seedTransactions: Transaction[] = [
  {
    id: "seed-headphones",
    date: "2026-12-24",
    item: "Wireless headphones",
    type: "purchase",
    quantity: 18,
    ratePerUnit: 3200,
    ratePer10Units: 32000,
    ratePer100Units: 320000,
    amount: 57600,
  },
  {
    id: "seed-chargers",
    date: "2026-12-23",
    item: "USB-C chargers",
    type: "purchase",
    quantity: 30,
    ratePerUnit: 850,
    ratePer10Units: 8500,
    ratePer100Units: 85000,
    amount: 25500,
  },
];

export const quantityOptions = [
  { label: "oneUnit", factor: 1 },
  { label: "tenUnits", factor: 10 },
  { label: "hundredUnits", factor: 100 },
] as const;

export const rateOptions = [1, 10, 100] as const;

const currencyFormatters = new Map<CurrencyCode, Intl.NumberFormat>();

export function formatCurrency(
  value: number,
  currency: CurrencyCode = DEFAULT_CURRENCY,
) {
  if (currency === "PKR") {
    return `\u2066Rs. ${Math.round(value).toLocaleString("en-PK")}\u2069`;
  }

  let formatter = currencyFormatters.get(currency);
  if (!formatter) {
    if (!currencies.some((entry) => entry.code === currency)) {
      throw new Error(`Unsupported currency code: ${currency}`);
    }
    formatter = new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
      currencyDisplay: "code",
    });
    currencyFormatters.set(currency, formatter);
  }
  return `\u2066${formatter.format(value)}\u2069`;
}

export function formatNumber(value: number, digits = 1) {
  const formatted = value.toLocaleString("en-PK", {
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  });
  return `\u2066${formatted}\u2069`;
}

export function formatUnitQuantity(
  value: number,
  unit: string,
  units: string,
) {
  return `${formatNumber(value, Number.isInteger(value) ? 0 : 1)} ${
    value === 1 ? unit : units
  }`;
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
    if (transaction.type === "purchase") return quantity + transaction.quantity;
    if (transaction.type === "sale") return quantity - transaction.quantity;
    return (
      quantity +
      (transaction.direction === "increase"
        ? transaction.quantity
        : -transaction.quantity)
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
        quantity: 0,
        averageCostPerUnit: 0,
      };

      if (transaction.type === "purchase") {
        const totalUnits = current.quantity + transaction.quantity;
        current.averageCostPerUnit =
          totalUnits > 0
            ? (current.quantity * current.averageCostPerUnit +
                transaction.quantity * transaction.ratePerUnit) /
              totalUnits
            : 0;
        current.quantity = totalUnits;
      } else if (transaction.type === "adjustment") {
        current.quantity = Math.max(
          0,
          current.quantity +
            (transaction.direction === "increase"
              ? transaction.quantity
              : -transaction.quantity),
        );
        if (current.quantity === 0) current.averageCostPerUnit = 0;
      } else {
        current.quantity = Math.max(
          0,
          current.quantity - transaction.quantity,
        );
        if (current.quantity === 0) current.averageCostPerUnit = 0;
      }
      stock.set(key, current);
    });

  return includeEmpty
    ? Array.from(stock.values())
    : Array.from(stock.values()).filter((item) => item.quantity > 0);
}

export function calculateSalePriceIndex(
  transactions: Transaction[],
): SalePriceItem[] {
  const items = new Map<
    string,
    {
      item: string;
      totalUnits: number;
      totalAmount: number;
      previousRatePerUnit: number | null;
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
        totalUnits: 0,
        totalAmount: 0,
        previousRatePerUnit: null,
        records: [],
      };
      item.records.push({
        id: transaction.id,
        date: transaction.date,
        ratePerUnit: transaction.ratePerUnit,
        changePerUnit:
          item.previousRatePerUnit === null
            ? null
            : transaction.ratePerUnit - item.previousRatePerUnit,
      });
      item.previousRatePerUnit = transaction.ratePerUnit;
      item.totalUnits += transaction.quantity;
      item.totalAmount += transaction.amount;
      items.set(key, item);
    });

  return Array.from(items.values())
    .map((item) => ({
      item: item.item,
      totalUnits: item.totalUnits,
      averageRatePerUnit: item.totalAmount / item.totalUnits,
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
      quantity += entry.quantity;
      average = quantity
        ? (oldValue + entry.quantity * entry.ratePerUnit) / quantity
        : 0;
    } else if (entry.type === "adjustment") {
      quantity = Math.max(
        0,
        quantity +
          (entry.direction === "increase"
            ? entry.quantity
            : -entry.quantity),
      );
      if (quantity === 0) average = 0;
    } else {
      quantity = Math.max(0, quantity - entry.quantity);
    }
  });
  return (transaction.ratePerUnit - average) * transaction.quantity;
}
