import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { CurrencyCode } from "../data/currencies";
import { displayItemName, type Translate } from "../data/translations";
import type { Language, Transaction } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import {
  formatDisplayDate,
  formatCurrency,
  formatUnitQuantity,
} from "../utils/ledger";
import { urduFontFamily } from "../theme/typography";

type Props = {
  currency: CurrencyCode;
  transaction: Transaction;
  language: Language;
  t: Translate;
  profit?: number;
  onEdit: () => void;
  onDelete: () => void;
};

export function TransactionRow({
  currency,
  transaction,
  language,
  t,
  profit,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const purchase = transaction.type === "purchase";
  const adjustment = transaction.type === "adjustment";
  const adjustmentIncrease =
    adjustment && transaction.direction === "increase";
  const isUrdu = language === "ur";
  return (
    <View style={styles.card}>
      <View style={[styles.main, isUrdu && styles.rtl]}>
        <View
          style={[
            styles.iconBox,
            purchase || adjustmentIncrease ? styles.purchase : styles.sale,
          ]}
        >
          <MaterialCommunityIcons
            name={
              adjustment
                ? adjustmentIncrease
                  ? "plus"
                  : "minus"
                : purchase
                  ? "arrow-bottom-left"
                  : "arrow-top-right"
            }
            size={20}
            color={
              purchase || adjustmentIncrease ? colors.green : colors.red
            }
          />
        </View>
        <View style={styles.details}>
          <View style={[styles.titleRow, isUrdu && styles.rtl]}>
            <Text style={[styles.itemName, isUrdu && styles.rtlText]}>
              {displayItemName(transaction.item, language)}
            </Text>
            {adjustment ? (
              <Text
                style={[
                  styles.amount,
                  !adjustmentIncrease && styles.saleAmount,
                ]}
              >
                {adjustmentIncrease ? "+" : "−"}
                {formatUnitQuantity(
                  transaction.quantity,
                  t("unit"),
                  t("units"),
                )}
              </Text>
            ) : (
              <Text style={[styles.amount, !purchase && styles.saleAmount]}>
                {purchase ? "+" : "−"}
                {formatCurrency(transaction.amount, currency)}
              </Text>
            )}
          </View>
          <Text style={[styles.meta, isUrdu && styles.rtlText]}>
            {adjustment ? (
              <>
                {adjustmentIncrease
                  ? t("adjustmentIncrease")
                  : t("adjustmentDecrease")}{" "}
                · {transaction.reason} · {formatDisplayDate(transaction.date)}
              </>
            ) : (
              <>
                {purchase ? t("purchase") : t("sale")} ·{" "}
                {formatUnitQuantity(
                  transaction.quantity,
                  t("unit"),
                  t("units"),
                )}{" "}
                · {formatCurrency(transaction.ratePerUnit, currency)} / {t("unit")} ·{" "}
                {formatDisplayDate(transaction.date)}
              </>
            )}
          </Text>
          {!adjustment && profit !== undefined && (
            <Text
              style={[
                styles.profit,
                { color: profit >= 0 ? colors.green : colors.red },
                isUrdu && styles.rtlText,
              ]}
            >
              {t("profitLoss")}: {formatCurrency(profit, currency)}
            </Text>
          )}
        </View>
      </View>
      <View style={[styles.actions, isUrdu && styles.rtl]}>
        {!adjustment && (
          <TouchableOpacity style={styles.actionButton} onPress={onEdit}>
            <MaterialCommunityIcons
              name="pencil-outline"
              size={15}
              color={colors.green}
            />
            <Text style={[styles.editText, isUrdu && styles.rtlText]}>
              {t("edit")}
            </Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity style={styles.actionButton} onPress={onDelete}>
          <MaterialCommunityIcons
            name="trash-can-outline"
            size={15}
            color={colors.red}
          />
          <Text style={[styles.deleteText, isUrdu && styles.rtlText]}>
            {t("delete")}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.forestShadow,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.025,
    shadowRadius: 8,
    elevation: 1,
  },
  main: { flexDirection: "row", alignItems: "center" },
  rtl: { flexDirection: "row-reverse" },
  iconBox: {
    width: 40,
    height: 40,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  purchase: { backgroundColor: colors.greenSoft },
  sale: { backgroundColor: colors.redSoft },
  details: { flex: 1 },
  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 6,
  },
  itemName: { color: colors.text, fontWeight: "800", fontSize: 14 },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  amount: { color: colors.green, fontWeight: "800", fontSize: 13 },
  saleAmount: { color: colors.red },
  meta: { color: colors.muted, fontSize: 10, marginTop: 4 },
  profit: { fontSize: 10, fontWeight: "700", marginTop: 5 },
  actions: {
    flexDirection: "row",
    justifyContent: "flex-end",
    gap: 12,
    marginTop: 8,
  },
  actionButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingVertical: 2,
  },
  editText: { color: colors.green, fontWeight: "700", fontSize: 10 },
  deleteText: { color: colors.red, fontWeight: "700", fontSize: 10 },
  });
}
