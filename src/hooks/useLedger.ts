import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useMemo, useState } from "react";
import { Alert } from "react-native";
import type { Language, Transaction } from "../types/ledger";
import type { ThemeMode } from "../theme/colors";
import {
  calculateSalePriceIndex,
  calculateStock,
  LANGUAGE_KEY,
  LOW_STOCK_KEY,
  normalizeDate,
  seedTransactions,
  STORAGE_KEY,
  THEME_KEY,
} from "../utils/ledger";

export function useLedger() {
  const [transactions, setTransactions] =
    useState<Transaction[]>(seedTransactions);
  const [language, setLanguage] = useState<Language>("ur");
  const [languageLoaded, setLanguageLoaded] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [minimumLevels, setMinimumLevels] = useState<Record<string, number>>({});
  const [minimumLevelsLoaded, setMinimumLevelsLoaded] = useState(false);
  const [themeMode, setThemeMode] = useState<ThemeMode>("light");
  const [themeLoaded, setThemeLoaded] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((value) => {
      if (value) {
        const saved: Transaction[] = JSON.parse(value);
        setTransactions(
          saved.map((transaction) => ({
            ...transaction,
            date: normalizeDate(transaction.date) || transaction.date,
          })),
        );
      }
      setLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (loaded) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  }, [transactions, loaded]);

  useEffect(() => {
    AsyncStorage.getItem(LANGUAGE_KEY).then((value) => {
      if (value === "ur" || value === "en") setLanguage(value);
      setLanguageLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (languageLoaded) AsyncStorage.setItem(LANGUAGE_KEY, language);
  }, [language, languageLoaded]);

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((value) => {
      if (value === "light" || value === "dark") setThemeMode(value);
      setThemeLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (themeLoaded) AsyncStorage.setItem(THEME_KEY, themeMode);
  }, [themeMode, themeLoaded]);

  useEffect(() => {
    AsyncStorage.getItem(LOW_STOCK_KEY).then((value) => {
      if (value) setMinimumLevels(JSON.parse(value));
      setMinimumLevelsLoaded(true);
    });
  }, []);

  useEffect(() => {
    if (minimumLevelsLoaded) {
      AsyncStorage.setItem(LOW_STOCK_KEY, JSON.stringify(minimumLevels));
    }
  }, [minimumLevels, minimumLevelsLoaded]);

  const stock = useMemo(() => calculateStock(transactions), [transactions]);
  const allStock = useMemo(
    () => calculateStock(transactions, true),
    [transactions],
  );
  const salePriceIndex = useMemo(
    () => calculateSalePriceIndex(transactions),
    [transactions],
  );
  const lowStockItems = useMemo(
    () =>
      allStock.filter((item) => {
        const minimum = minimumLevels[item.item.trim().toLowerCase()] || 0;
        return minimum > 0 && item.quantityKg <= minimum;
      }),
    [allStock, minimumLevels],
  );

  const saveTransaction = (transaction: Transaction) => {
    setTransactions((current) =>
      current.some((entry) => entry.id === transaction.id)
        ? current.map((entry) =>
            entry.id === transaction.id ? transaction : entry,
          )
        : [transaction, ...current],
    );
  };

  const setMinimumLevel = (item: string, value: number) => {
    const key = item.trim().toLowerCase();
    setMinimumLevels((current) => {
      const next = { ...current };
      if (value > 0) next[key] = value;
      else delete next[key];
      return next;
    });
  };

  const deleteTransaction = (transaction: Transaction, confirmLabel: string) => {
    Alert.alert(
      confirmLabel,
      `${transaction.item} · ${transaction.date}`,
      [
        { text: language === "ur" ? "منسوخ" : "Cancel", style: "cancel" },
        {
          text: language === "ur" ? "حذف" : "Delete",
          style: "destructive",
          onPress: () =>
            setTransactions((current) =>
              current.filter((entry) => entry.id !== transaction.id),
            ),
        },
      ],
    );
  };

  return {
    transactions,
    stock,
    salePriceIndex,
    minimumLevels,
    lowStockItems,
    language,
    setLanguage,
    themeMode,
    setThemeMode,
    saveTransaction,
    setMinimumLevel,
    deleteTransaction: (transaction: Transaction) =>
      deleteTransaction(
        transaction,
        language === "ur" ? "لین دین حذف کریں؟" : "Delete this transaction?",
      ),
  };
}
