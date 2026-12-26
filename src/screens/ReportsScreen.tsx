import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SectionHeading } from "../components/SectionHeading";
import type { CurrencyCode } from "../data/currencies";
import type { Translate } from "../data/translations";
import type { Language, Transaction } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import {
  calculateSaleProfit,
  formatInputDate,
  formatCurrency,
  formatUnitQuantity,
  normalizeDate,
  today,
} from "../utils/ledger";
import {
  buildReportPdfHtml,
  createReportPdfFilename,
  type ReportSummary,
} from "../utils/reportPdfHtml";
import { exportReportPdf } from "../utils/reportPdf";

type Props = {
  transactions: Transaction[];
  currency: CurrencyCode;
  language: Language;
  businessName: string;
  t: Translate;
};

export function ReportsScreen({
  transactions,
  currency,
  language,
  businessName,
  t,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const todayDate = today();
  const [fromDate, setFromDate] = useState(
    formatInputDate(`${todayDate.slice(0, 8)}01`),
  );
  const [toDate, setToDate] = useState(formatInputDate(todayDate));
  const [pdfExporting, setPdfExporting] = useState(false);
  const isUrdu = language === "ur";
  const start = normalizeDate(fromDate);
  const end = normalizeDate(toDate);
  const validRange = Boolean(start && end && start <= end);

  const summary = useMemo<ReportSummary | null>(() => {
    if (!start || !end || start > end) return null;
    const entries = transactions.filter(
      (transaction) => transaction.date >= start && transaction.date <= end,
    );
    const purchases = entries.filter(
      (transaction) => transaction.type === "purchase",
    );
    const sales = entries.filter(
      (transaction) => transaction.type === "sale",
    );
    const adjustments = entries.filter(
      (transaction) => transaction.type === "adjustment",
    );
    return {
      purchasesAmount: purchases.reduce(
        (total, transaction) => total + transaction.amount,
        0,
      ),
      purchasedUnits: purchases.reduce(
        (total, transaction) => total + transaction.quantity,
        0,
      ),
      salesAmount: sales.reduce(
        (total, transaction) => total + transaction.amount,
        0,
      ),
      soldUnits: sales.reduce(
        (total, transaction) => total + transaction.quantity,
        0,
      ),
      profit: sales.reduce(
        (total, transaction) =>
          total + calculateSaleProfit(transaction, transactions),
        0,
      ),
      adjustmentCount: adjustments.length,
      transactionCount: entries.length,
      start,
      end,
      entries,
    };
  }, [transactions, start, end]);

  const onExportPdf = async () => {
    if (!summary || pdfExporting) return;
    setPdfExporting(true);
    try {
      const filename = createReportPdfFilename(
        businessName,
        today(),
      );
      const html = buildReportPdfHtml({
        businessName,
        currency,
        language,
        summary,
        t,
        filename,
      });
      await exportReportPdf(html, filename);
    } catch (error) {
      console.error("Could not export report PDF.", error);
      Alert.alert(t("pdfExportErrorTitle"), t("pdfExportErrorMessage"));
    } finally {
      setPdfExporting(false);
    }
  };

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
    >
      <SectionHeading
        title={t("reports")}
        eyebrow={t("ledgerEyebrow")}
        language={language}
      />
      <View style={styles.periodCard}>
        <View style={[styles.periodTitleRow, isUrdu && styles.rtl]}>
          <MaterialCommunityIcons
            name="calendar-range"
            size={18}
            color={colors.green}
          />
          <Text style={[styles.periodTitle, isUrdu && styles.rtlText]}>
            {t("reportPeriod")}
          </Text>
        </View>
        <View style={[styles.dateRange, isUrdu && styles.rtl]}>
          <View style={styles.dateField}>
            <Text style={[styles.dateLabel, isUrdu && styles.rtlText]}>
              {t("dateFrom")}
            </Text>
            <TextInput
              accessibilityLabel={t("dateFrom")}
              style={[styles.dateInput, isUrdu && styles.rtlText]}
              value={fromDate}
              onChangeText={setFromDate}
              placeholder="DD/MM/YYYY"
            />
          </View>
          <View style={styles.dateField}>
            <Text style={[styles.dateLabel, isUrdu && styles.rtlText]}>
              {t("dateTo")}
            </Text>
            <TextInput
              accessibilityLabel={t("dateTo")}
              style={[styles.dateInput, isUrdu && styles.rtlText]}
              value={toDate}
              onChangeText={setToDate}
              placeholder="DD/MM/YYYY"
            />
          </View>
        </View>
        {!validRange && (
          <Text style={[styles.dateError, isUrdu && styles.rtlText]}>
            {t("invalidDateRange")}
          </Text>
        )}
      </View>
      {summary && (
        <>
          <Text style={[styles.periodCaption, isUrdu && styles.rtlText]}>
            {formatInputDate(summary.start)} – {formatInputDate(summary.end)} ·{" "}
            {summary.transactionCount}{" "}
            {t(summary.transactionCount === 1 ? "transaction" : "transactions")}
          </Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={`${t("exportPdf")}. ${t("exportPdfHint")}`}
            accessibilityState={{ disabled: pdfExporting, busy: pdfExporting }}
            disabled={pdfExporting}
            style={[styles.pdfButton, pdfExporting && styles.pdfButtonDisabled, isUrdu && styles.rtl]}
            onPress={onExportPdf}
          >
            <View style={styles.pdfIcon}>
              <MaterialCommunityIcons
                name={pdfExporting ? "progress-clock" : "file-pdf-box"}
                size={22}
                color={colors.white}
              />
            </View>
            <View style={styles.pdfCopy}>
              <Text style={[styles.pdfTitle, isUrdu && styles.rtlText]}>
                {pdfExporting ? t("exportingPdf") : t("exportPdf")}
              </Text>
              <Text style={[styles.pdfHint, isUrdu && styles.rtlText]}>
                {t("exportPdfHint")}
              </Text>
            </View>
            <MaterialCommunityIcons
              name={isUrdu ? "arrow-left" : "arrow-right"}
              size={19}
              color={colors.gold}
            />
          </TouchableOpacity>
          <View style={styles.metrics}>
            <MetricCard
              icon="basket-plus-outline"
              label={t("purchaseTotal")}
              value={formatCurrency(summary.purchasesAmount, currency)}
              colors={colors}
            />
            <MetricCard
              icon="basket-minus-outline"
              label={t("salesTotal")}
              value={formatCurrency(summary.salesAmount, currency)}
              colors={colors}
            />
            <MetricCard
              icon="chart-line"
              label={t("realizedProfit")}
              value={formatCurrency(summary.profit, currency)}
              colors={colors}
              positive={summary.profit >= 0}
            />
          </View>
          <View style={styles.detailCard}>
            <DetailRow
              label={t("purchasedQuantity")}
              value={formatUnitQuantity(
                summary.purchasedUnits,
                t("unit"),
                t("units"),
              )}
              isUrdu={isUrdu}
              colors={colors}
            />
            <View style={styles.separator} />
            <DetailRow
              label={t("soldQuantity")}
              value={formatUnitQuantity(
                summary.soldUnits,
                t("unit"),
                t("units"),
              )}
              isUrdu={isUrdu}
              colors={colors}
            />
            <View style={styles.separator} />
            <DetailRow
              label={t("stockAdjustments")}
              value={String(summary.adjustmentCount)}
              isUrdu={isUrdu}
              colors={colors}
            />
          </View>
        </>
      )}
    </ScrollView>
  );
}

function MetricCard({
  icon,
  label,
  value,
  colors,
  positive,
}: {
  icon: "basket-plus-outline" | "basket-minus-outline" | "chart-line";
  label: string;
  value: string;
  colors: ThemeColors;
  positive?: boolean;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.metricCard}>
      <MaterialCommunityIcons
        name={icon}
        size={18}
        color={positive === undefined ? colors.green : positive ? colors.green : colors.red}
      />
      <Text style={styles.metricLabel} numberOfLines={2}>
        {label}
      </Text>
      <Text
        style={[
          styles.metricValue,
          positive !== undefined && {
            color: positive ? colors.green : colors.red,
          },
        ]}
        numberOfLines={1}
        adjustsFontSizeToFit
      >
        {value}
      </Text>
    </View>
  );
}

function DetailRow({
  label,
  value,
  isUrdu,
  colors,
}: {
  label: string;
  value: string;
  isUrdu: boolean;
  colors: ThemeColors;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={[styles.detailRow, isUrdu && styles.rtl]}>
      <Text style={[styles.detailLabel, isUrdu && styles.rtlText]}>
        {label}
      </Text>
      <Text style={styles.detailValue}>{value}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    scroll: { flex: 1, backgroundColor: colors.paper },
    content: { paddingHorizontal: 16, paddingTop: 12, paddingBottom: 24 },
    periodCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 14,
    },
    periodTitleRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginBottom: 10,
    },
    periodTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
    dateRange: { flexDirection: "row", gap: 9 },
    dateField: { flex: 1 },
    dateLabel: {
      color: colors.muted,
      fontSize: 10,
      fontWeight: "700",
      marginBottom: 5,
    },
    dateInput: {
      minHeight: 43,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      backgroundColor: colors.paper,
      paddingHorizontal: 10,
      color: colors.text,
      fontSize: 12,
    },
    dateError: { color: colors.red, fontSize: 10, marginTop: 8 },
    periodCaption: {
      color: colors.muted,
      fontSize: 10,
      fontWeight: "700",
      marginTop: 14,
      marginBottom: 8,
    },
    pdfButton: {
      minHeight: 66,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 13,
      paddingVertical: 10,
      marginBottom: 10,
      borderRadius: 16,
      backgroundColor: colors.forest,
    },
    pdfButtonDisabled: { opacity: 0.7 },
    pdfIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.green,
    },
    pdfCopy: { flex: 1, gap: 3 },
    pdfTitle: { color: colors.white, fontSize: 12, fontWeight: "800" },
    pdfHint: { color: colors.forestText, fontSize: 9, fontWeight: "600" },
    metrics: { flexDirection: "row", gap: 8 },
    metricCard: {
      flex: 1,
      minHeight: 120,
      borderRadius: 18,
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.line,
      padding: 11,
      justifyContent: "space-between",
      shadowColor: colors.forestShadow,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.035,
      shadowRadius: 9,
      elevation: 1,
    },
    metricLabel: {
      color: colors.muted,
      fontSize: 9,
      fontWeight: "700",
      minHeight: 25,
    },
    metricValue: { color: colors.text, fontSize: 11, fontWeight: "800" },
    detailCard: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.line,
      borderRadius: 16,
      paddingHorizontal: 14,
      marginTop: 10,
    },
    detailRow: {
      minHeight: 45,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 8,
    },
    detailLabel: { color: colors.muted, fontSize: 11 },
    detailValue: { color: colors.text, fontSize: 12, fontWeight: "800" },
    separator: { height: 1, backgroundColor: colors.line },
    rtl: { flexDirection: "row-reverse" },
    rtlText: {
      fontFamily: urduFontFamily,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: 22,
    },
  });
}
