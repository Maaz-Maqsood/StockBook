import React, { useEffect, useRef, useState } from "react";
import { Alert, StyleSheet, View } from "react-native";
import * as DocumentPicker from "expo-document-picker";
import { BottomDock } from "./components/BottomDock";
import { BusinessNameSetupModal } from "./components/BusinessNameSetupModal";
import { RestoreBackupModal } from "./components/RestoreBackupModal";
import { SettingsModal } from "./components/SettingsModal";
import { ScreenHeader } from "./components/ScreenHeader";
import { TransactionFormModal } from "./components/TransactionFormModal";
import type { CurrencyCode } from "./data/currencies";
import { getTranslator } from "./data/translations";
import { useLedger } from "./hooks/useLedger";
import { exportLedger } from "./utils/exportLedger";
import { DashboardScreen } from "./screens/DashboardScreen";
import { HistoryScreen } from "./screens/HistoryScreen";
import { ReportsScreen } from "./screens/ReportsScreen";
import { StockScreen } from "./screens/StockScreen";
import type {
  Screen,
  TradeTransaction,
  TradeTransactionType,
  Transaction,
} from "./types/ledger";
import { darkColors, lightColors } from "./theme/colors";
import { ThemeProvider } from "./theme/ThemeContext";
import { parseLedgerBackup } from "./utils/parseLedgerBackup";
import type { LedgerBackup } from "./utils/parseLedgerBackup";
import { readPickedFile } from "./utils/readPickedFile";

export function StockBookApp() {
  const {
    transactions,
    stock,
    salePriceIndex,
    minimumLevels,
    lowStockItems,
    language,
    setLanguage,
    themeMode,
    setThemeMode,
    businessName,
    businessNameLoaded,
    businessNameLoadError,
    saveBusinessName,
    currency,
    currencyLoaded,
    currencyLoadError,
    saveCurrency,
    restoreLedger,
    restoreReady,
    saveTransaction,
    deleteTransaction,
    setMinimumLevel,
  } = useLedger();
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [transactionType, setTransactionType] =
    useState<TradeTransactionType | null>(null);
  const [editing, setEditing] = useState<TradeTransaction | null>(null);
  const [businessNameEditorVisible, setBusinessNameEditorVisible] =
    useState(false);
  const [settingsVisible, setSettingsVisible] = useState(false);
  const [businessNameEditorSession, setBusinessNameEditorSession] = useState(0);
  const [pendingBackup, setPendingBackup] = useState<LedgerBackup | null>(null);
  const [restoringBackup, setRestoringBackup] = useState(false);
  const businessNameErrorShown = useRef(false);
  const currencyErrorShown = useRef(false);
  const t = getTranslator(language);
  const themeColors = themeMode === "dark" ? darkColors : lightColors;

  useEffect(() => {
    if (businessNameLoadError && !businessNameErrorShown.current) {
      businessNameErrorShown.current = true;
      Alert.alert(t("businessNameLoadErrorTitle"), t("businessNameLoadErrorMessage"));
    }
  }, [businessNameLoadError, t]);

  useEffect(() => {
    if (currencyLoadError && !currencyErrorShown.current) {
      currencyErrorShown.current = true;
      Alert.alert(t("currencyLoadErrorTitle"), t("currencyLoadErrorMessage"));
    }
  }, [currencyLoadError, t]);

  const openForm = (
    type: TradeTransactionType,
    transaction?: TradeTransaction,
  ) => {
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

  const onSaveBusinessName = async (name: string) => {
    await saveBusinessName(name);
    setBusinessNameEditorVisible(false);
  };

  const onSelectCurrency = async (nextCurrency: CurrencyCode) => {
    try {
      await saveCurrency(nextCurrency);
      return true;
    } catch (error) {
      console.error("Could not save the currency setting.", error);
      Alert.alert(t("currencySaveErrorTitle"), t("currencySaveErrorMessage"));
      return false;
    }
  };

  const openBusinessNameEditor = () => {
    setSettingsVisible(false);
    setBusinessNameEditorSession((session) => session + 1);
    setBusinessNameEditorVisible(true);
  };

  const onExport = async (format: "csv" | "json") => {
    try {
      await exportLedger(
        format,
        transactions,
        minimumLevels,
        businessName,
        currency,
      );
    } catch (error) {
      console.error("Could not export StockBook data.", error);
      Alert.alert(t("exportError"), t("exportErrorMessage"));
    }
  };

  const onImportBackup = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/json",
        copyToCacheDirectory: true,
        base64: false,
      });
      if (result.canceled) return;
      const asset = result.assets[0];
      if (!asset) return;
      if (asset.size !== undefined && asset.size > 20 * 1024 * 1024) {
        throw new Error("The selected backup file is too large.");
      }

      const contents = await readPickedFile(asset.uri, asset.file);
      const backup = parseLedgerBackup(contents);
      setPendingBackup(backup);
    } catch (error) {
      console.error("Could not read StockBook backup.", error);
      Alert.alert(t("restoreErrorTitle"), t("restoreInvalidBackupMessage"));
    }
  };

  const onConfirmRestore = async () => {
    if (!pendingBackup || restoringBackup) return;
    setRestoringBackup(true);
    try {
      await restoreLedger(pendingBackup);
      setPendingBackup(null);
      Alert.alert(t("restoreSuccessTitle"), t("restoreSuccessMessage"));
    } catch (error) {
      console.error("Could not restore StockBook backup.", error);
      Alert.alert(t("restoreErrorTitle"), t("restoreErrorMessage"));
    } finally {
      setRestoringBackup(false);
    }
  };

  return (
    <ThemeProvider mode={themeMode}>
    <View style={[styles.viewport, { backgroundColor: themeColors.background }]}>
      <View
        style={[
          styles.app,
          { backgroundColor: themeColors.paper, shadowColor: themeColors.shadow },
        ]}
      >
        <View style={[styles.header, { backgroundColor: themeColors.forest }]}>
          <ScreenHeader
            language={language}
            t={t}
            title={t("brand")}
            subtitle={businessName}
            onOpenSettings={() => setSettingsVisible(true)}
          />
        </View>
        <View style={styles.body}>
          {screen === "dashboard" && (
            <DashboardScreen
              currency={currency}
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
              currency={currency}
              stock={stock}
              transactions={transactions}
              language={language}
              t={t}
              minimumLevels={minimumLevels}
              lowStockItems={lowStockItems}
              onSetMinimumLevel={setMinimumLevel}
              onAdjust={saveTransaction}
            />
          )}
          {screen === "history" && (
            <HistoryScreen
              currency={currency}
              transactions={transactions}
              language={language}
              t={t}
              onEdit={(transaction) => openForm(transaction.type, transaction)}
              onDelete={deleteTransaction}
              onExport={onExport}
              onImport={onImportBackup}
              restoreReady={restoreReady}
            />
          )}
          {screen === "reports" && (
            <ReportsScreen
              transactions={transactions}
              currency={currency}
              language={language}
              businessName={businessName}
              t={t}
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
            currency={currency}
            type={transactionType}
            editing={editing}
            transactions={transactions}
            language={language}
            t={t}
            onClose={closeForm}
            onSave={onSave}
          />
        )}
        <SettingsModal
          visible={settingsVisible}
          businessName={businessName}
          currency={currency}
          currencyLoaded={currencyLoaded}
          language={language}
          themeMode={themeMode}
          t={t}
          onClose={() => setSettingsVisible(false)}
          onSelectCurrency={onSelectCurrency}
          onToggleLanguage={() =>
            setLanguage(language === "ur" ? "en" : "ur")
          }
          onToggleTheme={() =>
            setThemeMode(themeMode === "dark" ? "light" : "dark")
          }
          onEditBusinessName={openBusinessNameEditor}
        />
        <BusinessNameSetupModal
          key={`${businessNameEditorVisible ? "edit" : "setup"}-${businessNameEditorSession}`}
          visible={
            businessNameLoaded &&
            !businessNameLoadError &&
            (!businessName || businessNameEditorVisible)
          }
          language={language}
          t={t}
          initialName={businessName}
          onClose={
            businessName
              ? () => setBusinessNameEditorVisible(false)
              : undefined
          }
          onSave={onSaveBusinessName}
        />
        <RestoreBackupModal
          visible={pendingBackup !== null}
          count={pendingBackup?.transactions.length ?? 0}
          language={language}
          t={t}
          busy={restoringBackup}
          onCancel={() => setPendingBackup(null)}
          onConfirm={onConfirmRestore}
        />
      </View>
    </View>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  viewport: { flex: 1, backgroundColor: lightColors.background },
  app: {
    flex: 1,
    width: "100%",
    maxWidth: 520,
    alignSelf: "center",
    backgroundColor: lightColors.paper,
    overflow: "hidden",
    shadowColor: lightColors.shadow,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.12,
    shadowRadius: 28,
    elevation: 8,
  },
  header: { backgroundColor: lightColors.forest, paddingTop: 22 },
  body: { flex: 1 },
});
