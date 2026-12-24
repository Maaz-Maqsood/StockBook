import React, { useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import { BottomDock } from "./components/BottomDock";
import { ScreenHeader } from "./components/ScreenHeader";
import { TransactionFormModal } from "./components/TransactionFormModal";
import { getTranslator } from "./data/translations";
import { useLedger } from "./hooks/useLedger";
import { exportLedger } from "./utils/exportLedger";
import { DashboardScreen } from "./screens/DashboardScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { StockScreen } from "./screens/StockScreen";
import type { Screen, Transaction, TransactionType } from "./types/ledger";
import { colors } from "./theme/colors";

export function StockBookApp() {
  const {
    transactions,
    stock,
    salePriceIndex,
    minimumLevels,
    lowStockItems,
    language,
    setLanguage,
    saveTransaction,
    deleteTransaction,
    setMinimumLevel,
  } = useLedger();
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [transactionType, setTransactionType] = useState<TransactionType | null>(null);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const t = getTranslator(language);

  const openForm = (type: TransactionType, transaction?: Transaction) => {
    setEditing(transaction || null);
    setTransactionType(type);
  };

  const closeForm = () => {
    setTransactionType(null);
    setEditing(null);
  };

  const onSave = (transaction: Transaction) => {
    saveTransaction(transaction);
    closeForm();
  };

  const onExport = async (format: "csv" | "json") => {
    try {
      await exportLedger(format, transactions, minimumLevels);
    } catch (error) {
      console.error("Could not export StockBook data.", error);
      Alert.alert(t("exportError"), t("exportErrorMessage"));
    }
  };

  return (
    <View style={styles.viewport}>
      <View style={styles.app}>
        <View style={styles.header}>
          <ScreenHeader
            language={language}
            title={t("brand")}
            subtitle="Abdul Rehman Traders"
            onToggleLanguage={() => setLanguage(language === "ur" ? "en" : "ur")}
          />
        </View>
        <View style={styles.body}>
          {screen === "dashboard" && (
            <DashboardScreen
              language={language}
              t={t}
              transactions={transactions}
              stock={stock}
              salePriceIndex={salePriceIndex}
              minimumLevels={minimumLevels}
              lowStockItems={lowStockItems}
              onNavigate={setScreen}
              onEdit={(transaction) => openForm(transaction.type, transaction)}
              onDelete={deleteTransaction}
            />
          )}
          {screen === "stock" && (
            <StockScreen
              stock={stock}
              language={language}
              t={t}
              minimumLevels={minimumLevels}
              lowStockItems={lowStockItems}
              onSetMinimumLevel={setMinimumLevel}
            />
          )}
          {screen === "history" && (
            <HistoryScreen
              transactions={transactions}
              language={language}
              t={t}
              onEdit={(transaction) => openForm(transaction.type, transaction)}
              onDelete={deleteTransaction}
              onExport={onExport}
            />
          )}
        </View>
        <BottomDock
          screen={screen}
          language={language}
          t={t}
          onNavigate={setScreen}
          onAdd={(type) => openForm(type)}
        />
        {transactionType !== null && (
          <TransactionFormModal
            key={`${transactionType}-${editing?.id || "new"}`}
            visible
            type={transactionType}
            editing={editing}
            transactions={transactions}
            language={language}
            t={t}
            onClose={closeForm}
            onSave={onSave}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  viewport: { flex: 1, backgroundColor: "#E6EBE4" },
  app: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    backgroundColor: colors.paper,
    overflow: "hidden",
    shadowColor: "#18382B",
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  },
  header: { backgroundColor: colors.forest, paddingTop: 22 },
  body: { flex: 1 },
});
