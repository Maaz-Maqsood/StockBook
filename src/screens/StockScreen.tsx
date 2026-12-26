import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { InventoryCard } from "../components/InventoryCard";
import { MinimumLevelModal } from "../components/MinimumLevelModal";
import { SectionHeading } from "../components/SectionHeading";
import { StockAdjustmentModal } from "../components/StockAdjustmentModal";
import type { CurrencyCode } from "../data/currencies";
import type { Translate } from "../data/translations";
import type {
  Language,
  StockAdjustment,
  StockItem,
  Transaction,
} from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import { formatCurrency, formatUnitQuantity } from "../utils/ledger";

type Props = {
  currency: CurrencyCode;
  stock: StockItem[];
  language: Language;
  t: Translate;
  minimumLevels: Record<string, number>;
  lowStockItems: StockItem[];
  transactions: Transaction[];
  onSetMinimumLevel: (item: string, value: number) => void;
  onAdjust: (adjustment: StockAdjustment) => void;
};

export function StockScreen({
  currency,
  stock,
  language,
  t,
  minimumLevels,
  lowStockItems,
  transactions,
  onSetMinimumLevel,
  onAdjust,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [editingItem, setEditingItem] = useState<StockItem | null>(null);
  const [adjustingStock, setAdjustingStock] = useState(false);
  const isUrdu = language === "ur";
  const visibleStock = [
    ...stock,
    ...lowStockItems.filter(
      (lowItem) =>
        !stock.some(
          (item) => item.item.toLowerCase() === lowItem.item.toLowerCase(),
        ),
    ),
  ];
  const totalUnits = stock.reduce((sum, item) => sum + item.quantity, 0);
  const totalValue = stock.reduce(
    (sum, item) => sum + item.quantity * item.averageCostPerUnit,
    0,
  );
  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      <View style={[styles.intro, isUrdu && styles.rtl]}>
        <View style={styles.icon}>
          <MaterialCommunityIcons
            name="warehouse"
            size={23}
            color={colors.gold}
          />
        </View>
        <View style={{ flex: 1 }}>
          <Text
            style={[
              styles.title,
              isUrdu && styles.rtlText,
              isUrdu && styles.rtlTitle,
            ]}
          >
            {t("stockList")}
          </Text>
          <Text style={[styles.subtitle, isUrdu && styles.rtlText]}>
            {stock.length} {t("items")}
          </Text>
        </View>
      </View>
      <View style={[styles.overview, isUrdu && styles.rtl]}>
        <View>
          <Text style={[styles.label, isUrdu && styles.rtlText]}>
            {t("totalStock")}
          </Text>
          <Text style={styles.number}>
            {formatUnitQuantity(totalUnits, t("unit"), t("units"))}
          </Text>
        </View>
        <View style={styles.divider} />
        <View>
          <Text style={[styles.label, isUrdu && styles.rtlText]}>
            {t("stockValue")}
          </Text>
          <Text style={styles.number}>
            {formatCurrency(totalValue, currency)}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        style={[styles.adjustButton, isUrdu && styles.rtl]}
        onPress={() => setAdjustingStock(true)}
      >
        <MaterialCommunityIcons
          name="scale-balance"
          size={17}
          color={colors.green}
        />
        <Text style={[styles.adjustButtonText, isUrdu && styles.rtlText]}>
          {t("adjustStock")}
        </Text>
      </TouchableOpacity>
      {lowStockItems.length > 0 && (
        <View style={[styles.alert, isUrdu && styles.rtl]}>
          <MaterialCommunityIcons
            name="alert-circle-outline"
            size={19}
            color={colors.red}
          />
          <View style={styles.alertText}>
            <Text style={[styles.alertTitle, isUrdu && styles.rtlText]}>
              {t("lowStockAlert")}
            </Text>
            <Text style={[styles.alertCaption, isUrdu && styles.rtlText]}>
              {t("lowStockCount").replace(
                "{count}",
                String(lowStockItems.length),
              )}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={isUrdu ? "arrow-left" : "arrow-right"}
            size={16}
            color={colors.red}
          />
        </View>
      )}
      <SectionHeading
        title={t("itemPrices")}
        eyebrow={t("byProduct")}
        language={language}
      />
      {visibleStock.map((item) => {
        const key = item.item.trim().toLowerCase();
        const minimumLevel = minimumLevels[key] || 0;
        return (
          <InventoryCard
            key={item.item}
            item={item}
            currency={currency}
            language={language}
            t={t}
            minimumLevel={minimumLevel}
            isLowStock={minimumLevel > 0 && item.quantity <= minimumLevel}
            onSetMinimumLevel={() => setEditingItem(item)}
          />
        );
      })}
      {visibleStock.length === 0 && (
        <View style={styles.empty}>
          <MaterialCommunityIcons
            name="package-variant-closed"
            size={35}
            color={colors.green}
          />
          <Text style={[styles.emptyTitle, isUrdu && styles.rtlText]}>
            {isUrdu ? "ابھی اسٹاک موجود نہیں" : "Your inventory is empty"}
          </Text>
          <Text style={[styles.emptyHint, isUrdu && styles.rtlText]}>
            {isUrdu
              ? "اسٹاک شامل کرنے کے لیے خرید درج کریں۔"
              : "Add a purchase to start tracking stock."}
          </Text>
        </View>
      )}
      {editingItem && (
        <MinimumLevelModal
          key={editingItem.item}
          itemName={editingItem.item}
          startingValue={
            minimumLevels[editingItem.item.trim().toLowerCase()] || 0
          }
          language={language}
          t={t}
          onClose={() => setEditingItem(null)}
          onSave={(value) => {
            onSetMinimumLevel(editingItem.item, value);
            setEditingItem(null);
          }}
        />
      )}
      {adjustingStock && (
        <StockAdjustmentModal
          language={language}
          t={t}
          transactions={transactions}
          onClose={() => setAdjustingStock(false)}
          onSave={(adjustment) => {
            onAdjust(adjustment);
            setAdjustingStock(false);
          }}
        />
      )}
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  scroll: { flex: 1, backgroundColor: colors.paper },
  content: { paddingHorizontal: 16, paddingTop: 20, paddingBottom: 24 },
  intro: { flexDirection: "row", alignItems: "center", marginBottom: 17 },
  rtl: { flexDirection: "row-reverse" },
  icon: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: colors.forest,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  title: { color: colors.text, fontWeight: "800", fontSize: 21 },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlTitle: { lineHeight: 34 },
  subtitle: { color: colors.muted, fontSize: 11, marginTop: 3 },
  overview: {
    backgroundColor: colors.forest,
    borderRadius: 20,
    padding: 17,
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
  },
  adjustButton: {
    minHeight: 43,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.successBorder,
    backgroundColor: colors.greenSoft,
    marginTop: 10,
    marginBottom: 14,
  },
  adjustButtonText: { color: colors.green, fontSize: 11, fontWeight: "800" },
  label: { color: colors.forestText, fontSize: 10, marginBottom: 5 },
  number: { color: colors.white, fontSize: 16, fontWeight: "800" },
  divider: { width: 1, height: 34, backgroundColor: "rgba(255,255,255,0.2)" },
  alert: {
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
    backgroundColor: colors.redSurface,
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  alertText: { flex: 1 },
  alertTitle: { color: colors.red, fontSize: 11, fontWeight: "800" },
  alertCaption: { color: colors.redMuted, fontSize: 10, marginTop: 2 },
  empty: {
    alignItems: "center",
    paddingVertical: 35,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: colors.card,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 15,
    fontWeight: "800",
    marginTop: 10,
  },
  emptyHint: {
    color: colors.muted,
    fontSize: 11,
    textAlign: "center",
    marginTop: 5,
  },
  });
}
