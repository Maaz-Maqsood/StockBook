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
import type { Translate } from "../data/translations";
import type { Language, Transaction } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import { calculateSaleProfit, normalizeDate } from "../utils/ledger";
import { useMemo, useState } from "react";

type Props = {
  transactions: Transaction[];
  language: Language;
  t: Translate;
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
  onExport: (format: "csv" | "json") => void;
};

export function HistoryScreen({
  transactions,
  language,
  t,
  onEdit,
  onDelete,
  onExport,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [query, setQuery] = useState("");
  const [dateQuery, setDateQuery] = useState("");
  const isUrdu = language === "ur";
  const filtered = useMemo(
    () =>
      [...transactions]
        .filter(
          (entry) =>
            !query ||
            entry.item.toLowerCase().includes(query.trim().toLowerCase()),
        )
        .filter(
          (entry) => !dateQuery || entry.date === normalizeDate(dateQuery),
        )
        .sort((a, b) => b.date.localeCompare(a.date)),
    [transactions, query, dateQuery],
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
      </View>
      <View style={[styles.filters, isUrdu && styles.rtl]}>
        <View style={[styles.searchBox, { flex: 1 }]}>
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
        <TextInput
          style={[styles.dateInput, isUrdu && styles.rtlText]}
          placeholder="DD/MM/YYYY"
          value={dateQuery}
          onChangeText={setDateQuery}
        />
      </View>
      {filtered.map((transaction) => (
        <TransactionRow
          key={transaction.id}
          transaction={transaction}
          language={language}
          t={t}
          profit={
            transaction.type === "sale"
              ? calculateSaleProfit(transaction, transactions)
              : undefined
          }
          onEdit={() => onEdit(transaction)}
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
  dateInput: {
    width: 112,
    minHeight: 44,
    backgroundColor: colors.card,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.line,
    paddingHorizontal: 8,
    color: colors.text,
    fontSize: 10,
  },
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
