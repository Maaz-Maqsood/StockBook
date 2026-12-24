export type TransactionType = "purchase" | "sale";
export type Language = "ur" | "en";
export type Screen = "dashboard" | "stock" | "history";

export type Transaction = {
  id: string;
  date: string;
  item: string;
  type: TransactionType;
  quantityKg: number;
  ratePer40: number;
  ratePer100: number;
  amount: number;
};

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
