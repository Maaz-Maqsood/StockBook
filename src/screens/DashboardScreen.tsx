import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { InventoryCard } from "../components/InventoryCard";
import { InsightsCard } from "../components/InsightsCard";
import { SalePriceCard } from "../components/SalePriceCard";
import { SectionHeading } from "../components/SectionHeading";
import { TransactionRow } from "../components/TransactionRow";
import type { CurrencyCode } from "../data/currencies";
import type { Translate } from "../data/translations";
import type {
  Language,
  SalePriceItem,
  Screen,
  StockItem,
  TradeTransaction,
  Transaction,
} from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import { calculateSaleProfit, formatCurrency, formatNumber } from "../utils/ledger";

type Props = {
  currency: CurrencyCode;
  language: Language;
  t: Translate;
  transactions: Transaction[];
  stock: StockItem[];
  lowStockItems: StockItem[];
  minimumLevels: Record<string, number>;
  salePriceIndex: SalePriceItem[];
  onNavigate: (screen: Screen) => void;
  onEdit: (transaction: TradeTransaction) => void;
  onDelete: (transaction: Transaction) => void;
};

export function DashboardScreen({
  currency,
  language,
  t,
  transactions,
  stock,
  lowStockItems,
  minimumLevels,
  salePriceIndex,
  onNavigate,
  onEdit,
  onDelete,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";
  const totalUnits = stock.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = stock.reduce(
    (sum, item) => sum + item.quantity * item.averageCostPerUnit,
    0,
  );
  const recent = [...transactions]
    .sort((a, b) => `${b.date}-${b.id}`.localeCompare(`${a.date}-${a.id}`))
    .slice(0, 4);

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.hero, isUrdu && styles.rtl]}>
        <View style={styles.heroOrbOne} />
        <View style={styles.heroOrbTwo} />
        <View style={styles.heroContent}>
          <View style={[styles.greetingRow, isUrdu && styles.rtl]}>
            <Text
              style={[
                styles.greeting,
                isUrdu && styles.rtlText,
                isUrdu && styles.rtlGreeting,
              ]}
            >
              {t("dashboardGreeting")}
            </Text>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={[styles.liveText, isUrdu && styles.rtlText]}>
                {t("today")}
              </Text>
            </View>
          </View>
          <Text style={[styles.heroSubtitle, isUrdu && styles.rtlText]}>
            {t("dashboardSubtitle")}
          </Text>
          <Text style={[styles.totalCaption, isUrdu && styles.rtlText]}>
            {t("totalStock")}
          </Text>
          <View style={[styles.totalRow, isUrdu && styles.rtl]}>
            <Text style={styles.total}>{formatNumber(totalUnits, 0)}</Text>
            <Text style={styles.totalUnit}>
              {t(totalUnits === 1 ? "unit" : "units")}
            </Text>
          </View>
          <View style={styles.heroRule} />
          <View style={[styles.heroFoot, isUrdu && styles.rtl]}>
            <View style={styles.heroValueBlock}>
              <Text style={[styles.heroMeta, isUrdu && styles.rtlText]}>
                {t("stockValue")}
              </Text>
              <Text
                style={styles.heroValue}
                numberOfLines={1}
              >
                {formatCurrency(totalValue, currency)}
              </Text>
            </View>
            <View style={styles.heroValueBlock}>
              <Text style={[styles.heroMeta, isUrdu && styles.rtlText]}>
                {t("trackedProducts")}
              </Text>
              <Text style={styles.heroValue} numberOfLines={1}>
                {formatNumber(stock.length, 0)}
              </Text>
            </View>
            <View style={styles.heroSeal}>
              <MaterialCommunityIcons
                name="chart-box-outline"
                size={21}
                color={colors.gold}
              />
            </View>
          </View>
        </View>
      </View>

      <View style={[styles.quickStats, isUrdu && styles.rtl]}>
        <StatTile
          icon="file-document-outline"
          label={t("ledgerEntries")}
          value={formatNumber(transactions.length, 0)}
          language={language}
        />
        <StatTile
          icon="alert-circle-outline"
          label={t("lowStockAlert")}
          value={formatNumber(lowStockItems.length, 0)}
          language={language}
        />
      </View>

      {lowStockItems.length > 0 && (
        <TouchableOpacity
          style={[styles.lowStockBanner, isUrdu && styles.rtl]}
          onPress={() => onNavigate("stock")}
        >
          <View style={styles.alertIcon}>
            <MaterialCommunityIcons
              name="alert-outline"
              size={18}
              color={colors.red}
            />
          </View>
          <View style={styles.lowStockCopy}>
            <Text style={[styles.lowStockTitle, isUrdu && styles.rtlText]}>
              {t("lowStockAlert")}
            </Text>
            <Text
              style={[styles.lowStockDescription, isUrdu && styles.rtlText]}
            >
              {t("lowStockCount").replace(
                "{count}",
                String(lowStockItems.length),
              )}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={isUrdu ? "arrow-left" : "arrow-right"}
            size={17}
            color={colors.red}
          />
        </TouchableOpacity>
      )}

      <SectionHeading
        title={t("insights")}
        eyebrow={t("marketEyebrow")}
        language={language}
      />
      <InsightsCard
        transactions={transactions}
        salePriceIndex={salePriceIndex}
        currency={currency}
        language={language}
        t={t}
      />

      <SectionHeading
        title={t("itemPrices")}
        eyebrow={t("inventoryEyebrow")}
        language={language}
      />
      {stock.length > 0 ? (
        stock.map((item) => (
          <InventoryCard
            key={item.item}
            item={item}
            currency={currency}
            language={language}
            t={t}
            compact
            minimumLevel={minimumLevels[item.item.trim().toLowerCase()] || 0}
            isLowStock={lowStockItems.some(
              (lowItem) =>
                lowItem.item.toLowerCase() === item.item.toLowerCase(),
            )}
          />
        ))
      ) : (
        <EmptyState label={t("noResults")} language={language} />
      )}

      <SectionHeading
        title={t("saleIndex")}
        eyebrow={t("marketEyebrow")}
        language={language}
      />
      {salePriceIndex.length > 0 ? (
        salePriceIndex.map((item) => (
          <SalePriceCard
            key={item.item}
            item={item}
            currency={currency}
            language={language}
            t={t}
          />
        ))
      ) : (
        <EmptyState label={t("noSales")} language={language} />
      )}

      <SectionHeading
        title={t("recentTransactions")}
        eyebrow={t("latestEyebrow")}
        language={language}
        action={
          <TouchableOpacity
            style={styles.viewAll}
            onPress={() => onNavigate("history")}
          >
            <Text style={styles.viewAllText}>{t("viewAll")}</Text>
            <MaterialCommunityIcons
              name={isUrdu ? "arrow-left" : "arrow-right"}
              size={15}
              color={colors.green}
            />
          </TouchableOpacity>
        }
      />
      {recent.map((transaction) => (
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
    </ScrollView>
  );
}

function StatTile({
  icon,
  label,
  value,
  language,
}: {
  icon: "file-document-outline" | "alert-circle-outline";
  label: string;
  value: string;
  language: Language;
}) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.statTile}>
      <View style={styles.statIcon}>
        <MaterialCommunityIcons name={icon} size={19} color={colors.green} />
      </View>
      <Text style={[styles.statLabel, language === "ur" && styles.rtlText]}>
        {label}
      </Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function EmptyState({
  label,
  language,
}: {
  label: string;
  language: Language;
}) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.empty}>
      <MaterialCommunityIcons
        name="tray-alert"
        size={23}
        color={colors.muted}
      />
      <Text style={[styles.emptyText, language === "ur" && styles.rtlText]}>
        {label}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 30 },
  hero: {
    minHeight: 248,
    overflow: "hidden",
    borderRadius: 28,
    backgroundColor: colors.forest,
    padding: 22,
    position: "relative",
    borderWidth: 1,
    borderColor: "rgba(229,188,108,0.18)",
    shadowColor: colors.forestShadow,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 18,
    elevation: 4,
  },
  rtl: { flexDirection: "row-reverse" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlGreeting: { lineHeight: 30 },
  heroOrbOne: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -56,
    top: -74,
    backgroundColor: "rgba(90,165,119,0.18)",
  },
  heroOrbTwo: {
    position: "absolute",
    width: 118,
    height: 118,
    borderRadius: 59,
    right: 20,
    top: -47,
    borderWidth: 1,
    borderColor: "rgba(229,188,108,0.24)",
  },
  heroContent: { zIndex: 1, width: "100%" },
  greetingRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  greeting: { color: colors.white, fontSize: 18, fontWeight: "800" },
  liveBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 12,
    paddingHorizontal: 8,
    paddingVertical: 5,
    backgroundColor: "rgba(255,255,255,0.1)",
  },
  liveDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.greenBright,
  },
  liveText: { color: colors.forestText, fontSize: 9, fontWeight: "700" },
  heroSubtitle: { color: colors.headerMuted, fontSize: 11, marginTop: 4 },
  totalCaption: {
    color: colors.forestText,
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1.7,
    marginTop: 19,
  },
  totalRow: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 8,
    marginTop: 1,
  },
  total: {
    color: colors.white,
    fontSize: 39,
    letterSpacing: -1.3,
    fontWeight: "800",
  },
  totalUnit: { color: colors.gold, fontSize: 14, fontWeight: "800" },
  heroRule: {
    height: 1,
    backgroundColor: "rgba(255,255,255,0.13)",
    marginTop: 12,
    marginBottom: 12,
  },
  heroFoot: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 22,
  },
  heroValueBlock: { flex: 1 },
  heroMeta: { color: colors.forestText, fontSize: 9, marginBottom: 4 },
  heroValue: { color: colors.white, fontSize: 14, fontWeight: "800" },
  heroSeal: {
    width: 38,
    height: 38,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(229,188,108,0.35)",
    alignItems: "center",
    justifyContent: "center",
  },
  quickStats: { flexDirection: "row", gap: 10, marginTop: 12 },
  lowStockBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: colors.redSurface,
    borderRadius: 15,
    padding: 11,
    marginTop: 10,
  },
  alertIcon: {
    width: 34,
    height: 34,
    borderRadius: 12,
    backgroundColor: colors.redIconSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  lowStockCopy: { flex: 1 },
  lowStockTitle: { color: colors.red, fontSize: 11, fontWeight: "800" },
  lowStockDescription: { color: colors.redMuted, fontSize: 9, marginTop: 2 },
  statTile: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 19,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.forestShadow,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.035,
    shadowRadius: 10,
    elevation: 1,
  },
  statIcon: {
    width: 32,
    height: 32,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.greenSoft,
  },
  statLabel: { color: colors.muted, fontSize: 10, marginTop: 10 },
  statValue: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 3,
  },
  viewAll: { flexDirection: "row", alignItems: "center", gap: 2, padding: 4 },
  viewAllText: { color: colors.green, fontWeight: "800", fontSize: 11 },
  empty: {
    backgroundColor: colors.card,
    borderRadius: 17,
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  emptyText: { color: colors.muted, fontSize: 12 },
  });
}
