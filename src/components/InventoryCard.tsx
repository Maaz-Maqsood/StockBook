import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { CurrencyCode } from "../data/currencies";
import { displayItemName, type Translate } from "../data/translations";
import type { Language, StockItem } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import { formatCurrency, formatUnitQuantity } from "../utils/ledger";

type Props = {
  currency: CurrencyCode;
  item: StockItem;
  language: Language;
  t: Translate;
  compact?: boolean;
  minimumLevel?: number;
  isLowStock?: boolean;
  onSetMinimumLevel?: () => void;
};

export function InventoryCard({
  currency,
  item,
  language,
  t,
  compact = false,
  minimumLevel = 0,
  isLowStock = false,
  onSetMinimumLevel,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";
  return (
    <View style={[styles.card, compact && styles.compact]}>
      <View style={[styles.top, isUrdu && styles.rtl]}>
        <View style={styles.productBadge}>
          <MaterialCommunityIcons
            name="package-variant"
            size={21}
            color={colors.green}
          />
        </View>
        <View style={styles.nameBlock}>
          <Text
            style={[
              styles.name,
              isUrdu && styles.rtlText,
              isUrdu && styles.rtlName,
            ]}
          >
            {displayItemName(item.item, language)}
          </Text>
          <Text style={[styles.quantity, isUrdu && styles.rtlText]}>
            {formatUnitQuantity(item.quantity, t("unit"), t("units"))}
          </Text>
        </View>
        <View style={styles.valueBlock}>
          <Text style={[styles.valueCaption, isUrdu && styles.rtlText]}>
            {t("stockValue")}
          </Text>
          <Text style={styles.value}>
            {formatCurrency(item.quantity * item.averageCostPerUnit, currency)}
          </Text>
        </View>
      </View>
      <View style={[styles.prices, isUrdu && styles.rtl]}>
        <Price
          label={t("averagePerUnit")}
          value={item.averageCostPerUnit}
          currency={currency}
          language={language}
        />
        <View style={styles.divider} />
        <Price
          label={t("averagePerTenUnits")}
          value={item.averageCostPerUnit * 10}
          currency={currency}
          language={language}
        />
        <View style={styles.divider} />
        <Price
          label={t("averagePerHundredUnits")}
          value={item.averageCostPerUnit * 100}
          currency={currency}
          language={language}
        />
      </View>
      {onSetMinimumLevel && (
        <TouchableOpacity
          style={[
            styles.minimumButton,
            isLowStock && styles.minimumButtonLow,
            isUrdu && styles.rtl,
          ]}
          onPress={onSetMinimumLevel}
        >
          <MaterialCommunityIcons
            name={isLowStock ? "alert-circle-outline" : "bell-outline"}
            size={15}
            color={isLowStock ? colors.red : colors.green}
          />
          <Text
            style={[
              styles.minimumText,
              isLowStock && styles.minimumTextLow,
              isUrdu && styles.rtlText,
            ]}
          >
            {minimumLevel > 0
              ? `${t("minimumLevel")}: ${formatUnitQuantity(minimumLevel, t("unit"), t("units"))}`
              : t("setMinimum")}
          </Text>
          {isLowStock && (
            <Text style={[styles.lowBadge, isUrdu && styles.rtlText]}>
              {t("belowMinimum")}
            </Text>
          )}
        </TouchableOpacity>
      )}
    </View>
  );
}

function Price({
  label,
  value,
  currency,
  language,
}: {
  label: string;
  value: number;
  currency: CurrencyCode;
  language: Language;
}) {
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.priceCell}>
      <Text style={[styles.priceLabel, language === "ur" && styles.rtlText]}>
        {label}
      </Text>
      <Text style={styles.priceValue}>{formatCurrency(value, currency)}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 20,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.forestShadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.05,
    shadowRadius: 14,
    elevation: 2,
  },
  compact: { marginBottom: 9 },
  top: { flexDirection: "row", alignItems: "center" },
  rtl: { flexDirection: "row-reverse" },
  productBadge: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  nameBlock: { flex: 1 },
  name: { color: colors.text, fontSize: 16, fontWeight: "800" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlName: { lineHeight: 29 },
  quantity: { color: colors.muted, fontSize: 11, marginTop: 4 },
  quantityDot: { color: colors.muted },
  valueBlock: { alignItems: "flex-end", marginLeft: 8 },
  valueCaption: { color: colors.muted, fontSize: 9, marginBottom: 4 },
  value: { color: colors.green, fontWeight: "800", fontSize: 15 },
  prices: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 15,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  priceCell: { flex: 1, minWidth: 0 },
  priceLabel: { color: colors.muted, fontSize: 9 },
  priceValue: {
    color: colors.ink,
    fontSize: 12,
    fontWeight: "800",
    marginTop: 4,
  },
  divider: {
    width: 1,
    height: 28,
    backgroundColor: colors.line,
    marginHorizontal: 7,
  },
  minimumButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  minimumButtonLow: { borderTopColor: colors.redBorder },
  minimumText: {
    color: colors.green,
    fontWeight: "700",
    fontSize: 10,
    flex: 1,
  },
  minimumTextLow: { color: colors.red },
  lowBadge: {
    color: colors.red,
    backgroundColor: colors.redSoft,
    fontWeight: "800",
    fontSize: 9,
    paddingHorizontal: 7,
    paddingVertical: 4,
    borderRadius: 8,
  },
  });
}
