export type TradeTransactionType = "purchase" | "sale";
export type TransactionType = TradeTransactionType | "adjustment";
export type Language = "ur" | "en";
export type Screen = "dashboard" | "stock" | "history" | "reports";

type TransactionBase = {
  id: string;
  date: string;
  item: string;
  quantity: number;
};

type TradeTransactionFields = {
  ratePerUnit: number;
  ratePer10Units: number;
  ratePer100Units: number;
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
  quantity: number;
  averageCostPerUnit: number;
};

export type SalePriceRecord = {
  id: string;
  date: string;
  ratePerUnit: number;
  changePerUnit: number | null;
};

export type SalePriceItem = {
  item: string;
  totalUnits: number;
  averageRatePerUnit: number;
  records: SalePriceRecord[];
};
