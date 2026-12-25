export type TradeTransactionType = "purchase" | "sale";
export type TransactionType = TradeTransactionType | "adjustment";
export type Language = "ur" | "en";
export type Screen = "dashboard" | "stock" | "history" | "reports";

type TransactionBase = {
  id: string;
  date: string;
  item: string;
  quantityKg: number;
};

type TradeTransactionFields = {
  ratePer40: number;
  ratePer100: number;
  amount: number;
};

export type TradeTransaction =
  | (TransactionBase & TradeTransactionFields & { type: "purchase" })
  | (TransactionBase & TradeTransactionFields & { type: "sale" });

export type StockAdjustment = TransactionBase & {
  type: "adjustment";
  direction: "increase" | "decrease";
  reason: string;
};

export type Transaction = TradeTransaction | StockAdjustment;

export type StockItem = {
  item: string;
  quantityKg: number;
  averagePerKg: number;
};

export type SalePriceRecord = {
  id: string;
  date: string;
  ratePer40: number;
  changePer40: number | null;
};

export type SalePriceItem = {
  item: string;
  totalKg: number;
  averageRatePer40: number;
  records: SalePriceRecord[];
};
