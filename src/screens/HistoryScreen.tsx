import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SectionHeading } from "../components/SectionHeading";
import { TransactionRow } from "../components/TransactionRow";
import type { CurrencyCode } from "../data/currencies";
import type { Translate } from "../data/translations";
import type {
  Language,
  TradeTransaction,
  Transaction,
} from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import { calculateSaleProfit, normalizeDate } from "../utils/ledger";
import { useMemo, useState } from "react";

type Props = {
  currency: CurrencyCode;
  transactions: Transaction[];
  language: Language;
  t: Translate;
  onEdit: (transaction: TradeTransaction) => void;
  onDelete: (transaction: Transaction) => void;
  onExport: (format: "csv" | "json") => void;
  onImport: () => void;
  restoreReady: boolean;
};

export function HistoryScreen({
  currency,
  transactions,
  language,
  t,
  onEdit,
  onDelete,
  onExport,
  onImport,
  restoreReady,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [query, setQuery] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [typeFilter, setTypeFilter] = useState<
    "all" | "purchase" | "sale" | "adjustment"
  >("all");
  const isUrdu = language === "ur";
  const normalizedFrom = dateFrom ? normalizeDate(dateFrom) : null;
  const normalizedTo = dateTo ? normalizeDate(dateTo) : null;
  const validDateRange =
    (!dateFrom || normalizedFrom !== null) &&
    (!dateTo || normalizedTo !== null) &&
    (!normalizedFrom || !normalizedTo || normalizedFrom <= normalizedTo);
  const filtered = useMemo(
    () => (validDateRange
      ?
      [...transactions]
        .filter(
          (entry) =>
            !query ||
            entry.item.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .filter((entry) => typeFilter === "all" || entry.type === typeFilter)
        .filter((entry) => !normalizedFrom || entry.date >= normalizedFrom)
        .filter((entry) => !normalizedTo || entry.date <= normalizedTo)
        .sort((a, b) => b.date.localeCompare(a.date))
      : []),
    [
      transactions,
      query,
      normalizedFrom,
      normalizedTo,
      typeFilter,
      validDateRange,
    ],
  );
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <SectionHeading
        title={t("history")}
        eyebrow={t("ledgerEyebrow")}
        language={language}
      />
      <View style={styles.exportPanel}>
        <Text style={[styles.exportTitle, isUrdu && styles.rtlText]}>
          {t("backupHeading")}
        </Text>
        <View style={[styles.exportActions, isUrdu && styles.rtl]}>
          <TouchableOpacity
            style={styles.csvButton}
            onPress={() => onExport("csv")}
          >
            <MaterialCommunityIcons
              name="file-delimited-outline"
              size={17}
              color={colors.green}
            />
            <Text style={[styles.csvText, isUrdu && styles.rtlText]}>
              {t("exportCsv")}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.jsonButton}
            onPress={() => onExport("json")}
          >
            <MaterialCommunityIcons
              name="cloud-download-outline"
              size={17}
              color={colors.white}
            />
            <Text style={[styles.jsonText, isUrdu && styles.rtlText]}>
              {t("backupJson")}
            </Text>
          </TouchableOpacity>
        </View>
        <TouchableOpacity
          accessibilityRole="button"
          disabled={!restoreReady}
          style={[
            styles.restoreButton,
            !restoreReady && styles.disabledRestoreButton,
            isUrdu && styles.rtl,
          ]}
          onPress={onImport}
        >
          <MaterialCommunityIcons
            name="backup-restore"
            size={17}
            color={colors.green}
          />
          <Text style={[styles.restoreText, isUrdu && styles.rtlText]}>
            {t("restoreBackup")}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.filters, isUrdu && styles.rtl]}>
        <View style={styles.searchBox}>
          <MaterialCommunityIcons
            name="magnify"
            size={18}
            color={colors.muted}
          />
          <TextInput
            style={[styles.input, isUrdu && styles.rtlText]}
            placeholder={t("filterItem")}
            value={query}
            onChangeText={setQuery}
          />
        </View>
      </View>
      <View style={[styles.dateRange, isUrdu && styles.rtl]}>
        <TextInput
          style={[styles.dateInput, isUrdu && styles.rtlText]}
          accessibilityLabel={t("dateFrom")}
          placeholder={t("dateFrom")}
          value={dateFrom}
          onChangeText={setDateFrom}
        />
        <TextInput
          style={[styles.dateInput, isUrdu && styles.rtlText]}
          accessibilityLabel={t("dateTo")}
          placeholder={t("dateTo")}
          value={dateTo}
          onChangeText={setDateTo}
        />
      </View>
      {!validDateRange && (
        <Text style={[styles.dateError, isUrdu && styles.rtlText]}>
          {t("invalidDateRange")}
        </Text>
      )}
      <View style={[styles.typeFilters, isUrdu && styles.rtl]}>
        {(["all", "purchase", "sale", "adjustment"] as const).map((type) => (
          <TouchableOpacity
            key={type}
            accessibilityRole="button"
            accessibilityState={{ selected: typeFilter === type }}
            style={[
              styles.typeChip,
              typeFilter === type && styles.activeTypeChip,
            ]}
            onPress={() => setTypeFilter(type)}
          >
            <Text
              style={[
                styles.typeChipText,
                typeFilter === type && styles.activeTypeChipText,
                isUrdu && styles.rtlText,
              ]}
            >
              {t(
                type === "all"
                  ? "allTransactions"
                  : type === "adjustment"
                    ? "stockAdjustment"
                    : type,
              )}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
      {filtered.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          transaction={transaction}
          currency={currency}
          language={language}
          t={t}
          profit={
            transaction.type === "sale"
              ? calculateSaleProfit(transaction, transactions)
              : undefined
          }
          onEdit={() => {
            if (transaction.type !== "adjustment") onEdit(transaction);
          }}
          onDelete={() => onDelete(transaction)}
        />
      ))}
      {filtered.length === 0 && (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="text-search"
            size={30}
            color={colors.muted}
          />
          <Text style={[styles.emptyText, isUrdu && styles.rtlText]}>
            {t("noResults")}
          </Text>
        </View>
      )}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 16, paddingTop: 10, paddingBottom: 24 },
  filters: { flexDirection: "row", gap: 8, marginBottom: 13 },
  exportPanel: {
    padding: 13,
    backgroundColor: colors.card,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.line,
  },
  exportTitle: {
    color: colors.text,
    fontSize: 11,
    fontWeight: "800",
    marginBottom: 9,
  },
  exportActions: { flexDirection: "row", gap: 8 },
  restoreButton: {
    minHeight: 38,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.successBorder,
    backgroundColor: colors.greenSoft,
    marginTop: 8,
  },
  disabledRestoreButton: { opacity: 0.5 },
  restoreText: { color: colors.green, fontWeight: "800", fontSize: 10 },
  csvButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.successBorder,
    backgroundColor: colors.greenSoft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  csvText: { color: colors.green, fontWeight: "800", fontSize: 10 },
  jsonButton: {
    flex: 1,
    minHeight: 40,
    borderRadius: 12,
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  jsonText: { color: colors.white, fontWeight: "800", fontSize: 10 },
  rtl: { flexDirection: "row-reverse" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  searchBox: {
    flex: 1,
    minHeight: 44,
    backgroundColor: colors.card,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
  },
  input: { flex: 1, paddingVertical: 7, color: colors.text, fontSize: 12 },
  dateRange: { flexDirection: "row", gap: 8, marginBottom: 9 },
  dateInput: {
    flex: 1,
    minHeight: 44,
    backgroundColor: colors.card,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 8,
    color: colors.text,
    fontSize: 11,
  },
  dateError: {
    color: colors.red,
    fontSize: 10,
    marginBottom: 8,
  },
  typeFilters: {
    flexDirection: "row",
    gap: 6,
    marginBottom: 12,
  },
  typeChip: {
    flex: 1,
    minHeight: 34,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderRadius: 11,
    backgroundColor: colors.neutralSurface,
  },
  activeTypeChip: { backgroundColor: colors.forest },
  typeChipText: {
    color: colors.neutralText,
    fontSize: 9,
    fontWeight: "700",
  },
  activeTypeChipText: { color: colors.white },
  empty: {
    minHeight: 130,
    backgroundColor: colors.card,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    gap: 7,
  },
  emptyText: { color: colors.muted, fontSize: 12 },
  });
}
