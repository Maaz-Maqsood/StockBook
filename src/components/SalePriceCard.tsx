import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { CurrencyCode } from "../data/currencies";
import { displayItemName, type Translate } from "../data/translations";
import type { Language, SalePriceItem } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { formatCurrency, formatDisplayDate } from "../utils/ledger";
import { urduFontFamily } from "../theme/typography";

type Props = {
  item: SalePriceItem;
  currency: CurrencyCode;
  language: Language;
  t: Translate;
};

export function SalePriceCard({ item, currency, language, t }: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";
  return (
    <View style={styles.card}>
      <View style={[styles.head, isUrdu && styles.rtl]}>
        <View style={styles.iconBox}>
          <MaterialCommunityIcons
            name="chart-line-variant"
            size={19}
            color={colors.green}
          />
        </View>
        <View style={styles.nameBlock}>
          <Text style={[styles.itemName, isUrdu && styles.rtlText]}>
            {displayItemName(item.item, language)}
          </Text>
          <Text style={[styles.caption, isUrdu && styles.rtlText]}>
            {t("averageSalePrice")}
          </Text>
        </View>
        <Text style={styles.average}>
          {formatCurrency(item.averageRatePerUnit, currency)}
        </Text>
      </View>
      <View style={styles.records}>
        {item.records.map((record) => (
          <View key={record.id} style={[styles.record, isUrdu && styles.rtl]}>
            <Text style={styles.date}>{formatDisplayDate(record.date)}</Text>
            <View style={styles.rateGroup}>
              <Text style={[styles.rate, isUrdu && styles.rtlText]}>
                {formatCurrency(record.ratePerUnit, currency)} / {t("unit")}
              </Text>
              {record.changePerUnit !== null && (
                <Text
                  style={[
                    styles.change,
                    isUrdu && styles.rtlText,
                    {
                      color:
                        record.changePerUnit > 0
                          ? colors.green
                          : record.changePerUnit < 0
                            ? colors.red
                            : colors.muted,
                    },
                  ]}
                >
                  {t("changeFromPrevious")}:{" "}
                  {record.changePerUnit > 0
                    ? "+"
                    : record.changePerUnit < 0
                      ? "−"
                      : ""}
                  {formatCurrency(Math.abs(record.changePerUnit), currency)}
                </Text>
              )}
            </View>
          </View>
        ))}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 18,
    padding: 15,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.line,
  },
  head: { flexDirection: "row", alignItems: "center" },
  rtl: { flexDirection: "row-reverse" },
  iconBox: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 10,
  },
  nameBlock: { flex: 1 },
  itemName: { color: colors.text, fontWeight: "800", fontSize: 14 },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  caption: { color: colors.muted, fontSize: 9, marginTop: 3 },
  average: { color: colors.green, fontWeight: "800", fontSize: 13 },
  records: { marginTop: 10 },
  record: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: colors.line,
    paddingTop: 9,
    marginTop: 8,
  },
  date: { color: colors.muted, fontSize: 10 },
  rateGroup: { alignItems: "flex-end" },
  rate: { color: colors.text, fontWeight: "700", fontSize: 11 },
  change: { fontSize: 10, fontWeight: "800", marginTop: 2 },
  });
}
