import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import type { CurrencyCode } from "../data/currencies";
import { displayItemName, type Translate } from "../data/translations";
import type { Language, SalePriceItem, Transaction } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import {
  calculateSaleProfit,
  formatDisplayDate,
  formatCurrency,
} from "../utils/ledger";

type Props = {
  currency: CurrencyCode;
  transactions: Transaction[];
  salePriceIndex: SalePriceItem[];
  language: Language;
  t: Translate;
};

export function InsightsCard({
  currency,
  transactions,
  salePriceIndex,
  language,
  t,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";
  const realizedProfit = transactions
    .filter((entry) => entry.type === "sale")
    .reduce((sum, entry) => sum + calculateSaleProfit(entry, transactions), 0);

  return (
    <View style={styles.card}>
      <View style={[styles.profitPanel, isUrdu && styles.rtl]}>
        <View
          style={[styles.profitIcon, realizedProfit < 0 && styles.lossIcon]}
        >
          <MaterialCommunityIcons
            name={realizedProfit < 0 ? "trending-down" : "trending-up"}
            size={20}
            color={realizedProfit < 0 ? colors.red : colors.green}
          />
        </View>
        <View style={styles.profitCopy}>
          <Text style={[styles.profitLabel, isUrdu && styles.rtlText]}>
            {t("realizedProfit")}
          </Text>
          <Text style={[styles.profitCaption, isUrdu && styles.rtlText]}>
            {isUrdu ? "تمام درج شدہ فروخت" : "Across recorded sales"}
          </Text>
        </View>
        <Text
          style={[
            styles.profitValue,
            { color: realizedProfit < 0 ? colors.red : colors.green },
          ]}
        >
          {formatCurrency(realizedProfit, currency)}
        </Text>
      </View>

      <View style={styles.trendArea}>
        <View style={[styles.trendHeading, isUrdu && styles.rtl]}>
          <MaterialCommunityIcons
            name="chart-timeline-variant"
            size={16}
            color={colors.green}
          />
          <Text style={[styles.trendTitle, isUrdu && styles.rtlText]}>
            {t("saleTrend")}
          </Text>
        </View>
        {salePriceIndex.length === 0 ? (
          <Text style={[styles.emptyHint, isUrdu && styles.rtlText]}>
            {t("noTrend")}
          </Text>
        ) : (
          salePriceIndex.slice(0, 3).map((item) => {
            const records = [...item.records].reverse().slice(-5);
            const max = Math.max(
              ...records.map((record) => record.ratePerUnit),
              1,
            );
            return (
              <View key={item.item} style={styles.series}>
                <View style={[styles.seriesHeader, isUrdu && styles.rtl]}>
                  <Text style={[styles.seriesName, isUrdu && styles.rtlText]}>
                    {displayItemName(item.item, language)}
                  </Text>
                  <Text style={styles.latestPrice}>
                    {formatCurrency(records[records.length - 1].ratePerUnit, currency)}
                  </Text>
                </View>
                <View style={[styles.bars, isUrdu && styles.rtl]}>
                  {records.map((record) => (
                    <View key={record.id} style={styles.barColumn}>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.bar,
                            {
                              height: `${Math.max(14, (record.ratePerUnit / max) * 100)}%`,
                            },
                          ]}
                        />
                      </View>
                      <Text style={styles.barDate}>
                        {formatDisplayDate(record.date, true)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            );
          })
        )}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 19,
    padding: 14,
    marginBottom: 5,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.forestShadow,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.04,
    shadowRadius: 12,
    elevation: 2,
  },
  rtl: { flexDirection: "row-reverse" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  profitPanel: {
    minHeight: 55,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: colors.greenSoft,
    borderRadius: 15,
    paddingHorizontal: 11,
    paddingVertical: 8,
  },
  profitIcon: {
    width: 36,
    height: 36,
    borderRadius: 13,
    backgroundColor: colors.card,
    alignItems: "center",
    justifyContent: "center",
  },
  lossIcon: { backgroundColor: colors.redSoft },
  profitCopy: { flex: 1 },
  profitLabel: { color: colors.text, fontSize: 11, fontWeight: "800" },
  profitCaption: { color: colors.muted, fontSize: 9, marginTop: 3 },
  profitValue: { fontSize: 15, fontWeight: "800" },
  trendArea: {
    borderTopWidth: 1,
    borderTopColor: colors.line,
    marginTop: 14,
    paddingTop: 13,
  },
  trendHeading: { flexDirection: "row", alignItems: "center", gap: 7 },
  trendTitle: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  emptyHint: { color: colors.muted, fontSize: 10, marginTop: 11 },
  series: { marginTop: 10 },
  seriesHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  seriesName: { color: colors.text, fontSize: 10, fontWeight: "800" },
  latestPrice: { color: colors.green, fontSize: 10, fontWeight: "800" },
  bars: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    height: 55,
    marginTop: 5,
  },
  barColumn: {
    flex: 1,
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barTrack: {
    width: "100%",
    flex: 1,
    justifyContent: "flex-end",
    alignItems: "center",
  },
  bar: {
    width: "42%",
    minWidth: 8,
    maxWidth: 18,
    borderRadius: 5,
    backgroundColor: colors.greenBright,
  },
  barDate: { color: colors.muted, fontSize: 8, marginTop: 3 },
  });
}
