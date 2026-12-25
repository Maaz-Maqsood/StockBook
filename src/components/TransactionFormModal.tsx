import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { Translate } from "../data/translations";
import type {
  Language,
  TradeTransaction,
  TradeTransactionType,
  Transaction,
} from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import {
  formatNumber,
  formatInputDate,
  formatPKR,
  getStockOnDate,
  normalizeDate,
  quantityOptions,
  today,
} from "../utils/ledger";

type Props = {
  visible: boolean;
  type: TradeTransactionType | null;
  editing: TradeTransaction | null;
  transactions: Transaction[];
  language: Language;
  t: Translate;
  onClose: () => void;
  onSave: (transaction: Transaction) => void;
};

export function TransactionFormModal({
  visible,
  type,
  editing,
  transactions,
  language,
  t,
  onClose,
  onSave,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [item, setItem] = useState(editing?.item || "");
  const [date, setDate] = useState(formatInputDate(editing?.date || today()));
  const [quantity, setQuantity] = useState(
    editing ? String(editing.quantityKg) : "",
  );
  const [quantityUnit, setQuantityUnit] = useState("KG");
  const [rate, setRate] = useState(editing ? String(editing.ratePer40) : "");
  const [rateUnit, setRateUnit] = useState("40");
  const isUrdu = language === "ur";
  const isSale = type === "sale";

  const quantityNumber = Number(quantity);
  const rateNumber = Number(rate);
  const quantityFactor =
    quantityOptions.find((option) => option.label === quantityUnit)?.factor ||
    1;
  const quantityKg = quantityNumber * quantityFactor;
  const ratePer40 = rateUnit === "40" ? rateNumber : (rateNumber / 100) * 40;
  const convertedRate =
    rateNumber > 0
      ? rateUnit === "40"
        ? (rateNumber / 40) * 100
        : (rateNumber / 100) * 40
      : 0;
  const saleTotal =
    quantityKg * (rateUnit === "40" ? rateNumber / 40 : rateNumber / 100);

  const save = () => {
    const normalizedDate = normalizeDate(date);
    const cleanItem = item.trim();
    if (
      !cleanItem ||
      !normalizedDate ||
      quantityNumber <= 0 ||
      rateNumber <= 0
    ) {
      Alert.alert(
        t("missingTitle"),
        normalizedDate ? t("missingMessage") : t("invalidDate"),
      );
      return;
    }

    if (isSale) {
      const available = Math.max(
        0,
        getStockOnDate(transactions, cleanItem, normalizedDate, editing?.id),
      );
      if (quantityKg > available) {
        Alert.alert(
          t("lowStock"),
          t("availableOnly").replace("{quantity}", formatNumber(available)),
        );
        return;
      }
    }

    if (!type) return;
    onSave({
      id: editing?.id || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      date: normalizedDate,
      item: cleanItem,
      type,
      quantityKg,
      ratePer40,
      ratePer100: rateUnit === "40" ? (rateNumber / 40) * 100 : rateNumber,
      amount: quantityKg * (ratePer40 / 40),
    });
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={[styles.handleRow, isUrdu && styles.rtl]}>
            <View style={styles.handle} />
          </View>
          <View style={[styles.sheetHeader, isUrdu && styles.rtl]}>
            <View style={[styles.sheetIcon, isSale && styles.saleIcon]}>
              <MaterialCommunityIcons
                name={isSale ? "basket-minus-outline" : "basket-plus-outline"}
                size={23}
                color={isSale ? colors.red : colors.green}
              />
            </View>
            <View style={styles.sheetTitleGroup}>
              <Text style={[styles.sheetEyebrow, isUrdu && styles.rtlText]}>
                {editing ? t("edit") : t("add")}
              </Text>
              <Text
                style={[
                  styles.sheetTitle,
                  isUrdu && styles.rtlText,
                  isUrdu && styles.rtlTitle,
                ]}
              >
                {isSale ? t("sale") : t("purchase")}
              </Text>
            </View>
            <TouchableOpacity style={styles.closeButton} onPress={onClose}>
              <MaterialCommunityIcons
                name="close"
                size={20}
                color={colors.ink}
              />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.formScroll}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <FieldLabel
              label={t("itemName")}
              language={language}
              icon="grain"
            />
            <TextInput
              style={[styles.input, isUrdu && styles.rtlText]}
              value={item}
              onChangeText={setItem}
              placeholder={isUrdu ? "مثلاً گندم" : "e.g. Wheat"}
              placeholderTextColor={colors.placeholder}
            />

            <FieldLabel
              label={t("date")}
              language={language}
              icon="calendar-month-outline"
            />
            <TextInput
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.placeholder}
            />

            <FieldLabel
              label={t("quantity")}
              language={language}
              icon="weight-kilogram"
            />
            <View style={[styles.quantityRow, isUrdu && styles.rtl]}>
              <TextInput
                style={[styles.input, styles.quantityInput]}
                value={quantity}
                onChangeText={setQuantity}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.placeholder}
              />
              <View style={[styles.unitChoices, isUrdu && styles.rtl]}>
                {quantityOptions.map((option) => {
                  const selected = quantityUnit === option.label;
                  const label =
                    option.label === "Maund (40 KG)"
                      ? t("maund")
                      : option.label === "100 KG bag"
                        ? t("bag100")
                        : t("kg");
                  return (
                    <TouchableOpacity
                      key={option.label}
                      style={[
                        styles.unitChoice,
                        selected && styles.selectedUnit,
                      ]}
                      onPress={() => setQuantityUnit(option.label)}
                    >
                      <Text
                        style={[
                          styles.unitText,
                          selected && styles.selectedUnitText,
                          isUrdu && styles.rtlText,
                        ]}
                      >
                        {label}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <FieldLabel
              label={isSale ? t("saleRate") : t("purchaseRate")}
              language={language}
              icon="cash-multiple"
            />
            <View style={[styles.rateRow, isUrdu && styles.rtl]}>
              <TextInput
                style={[styles.input, styles.rateInput]}
                value={rate}
                onChangeText={setRate}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={colors.placeholder}
              />
              <View style={[styles.rateChoices, isUrdu && styles.rtl]}>
                {(["40", "100"] as const).map((unit) => {
                  const selected = rateUnit === unit;
                  return (
                    <TouchableOpacity
                      key={unit}
                      style={[
                        styles.rateChoice,
                        selected && styles.selectedRate,
                      ]}
                      onPress={() => setRateUnit(unit)}
                    >
                      <Text
                        style={[
                          styles.rateChoiceText,
                          selected && styles.selectedRateText,
                          isUrdu && styles.rtlText,
                        ]}
                      >
                        {unit === "40" ? t("per40") : t("per100")}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            {rateNumber > 0 && (
              <View style={[styles.conversion, isUrdu && styles.rtl]}>
                <MaterialCommunityIcons
                  name="swap-horizontal"
                  size={17}
                  color={colors.green}
                />
                <Text style={[styles.conversionText, isUrdu && styles.rtlText]}>
                  {rateUnit === "40" ? t("per100") : t("per40")}:{" "}
                  {formatPKR(convertedRate)}
                </Text>
              </View>
            )}

            {isSale && quantityNumber > 0 && rateNumber > 0 && (
              <View style={[styles.saleTotal, isUrdu && styles.rtl]}>
                <Text style={[styles.saleTotalLabel, isUrdu && styles.rtlText]}>
                  {t("saleAmount")}
                </Text>
                <Text style={styles.saleTotalValue}>
                  {formatPKR(saleTotal)}
                </Text>
              </View>
            )}
          </ScrollView>

          <View style={styles.footer}>
            <TouchableOpacity
              style={[styles.saveButton, isSale && styles.saleSaveButton]}
              onPress={save}
            >
              <MaterialCommunityIcons
                name={
                  editing
                    ? "content-save-outline"
                    : isSale
                      ? "basket-check-outline"
                      : "basket-plus-outline"
                }
                size={19}
                color={colors.white}
              />
              <Text style={[styles.saveButtonText, isUrdu && styles.rtlText]}>
                {editing
                  ? t("saveChanges")
                  : isSale
                    ? t("saveSale")
                    : t("savePurchase")}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function FieldLabel({
  label,
  language,
  icon,
}: {
  label: string;
  language: Language;
  icon:
    | "grain"
    | "calendar-month-outline"
    | "weight-kilogram"
    | "cash-multiple";
}) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={[styles.labelRow, language === "ur" && styles.rtl]}>
      <MaterialCommunityIcons name={icon} size={15} color={colors.green} />
      <Text style={[styles.label, language === "ur" && styles.rtlText]}>
        {label}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(10,28,21,0.55)",
    justifyContent: "flex-end",
  },
  sheet: {
    height: "88%",
    maxHeight: "92%",
    backgroundColor: colors.paper,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    overflow: "hidden",
    position: "relative",
  },
  handleRow: { alignItems: "center", height: 18, justifyContent: "center" },
  handle: { width: 38, height: 4, borderRadius: 2, backgroundColor: colors.line },
  rtl: { flexDirection: "row-reverse" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlTitle: { lineHeight: 34 },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 19,
    paddingBottom: 15,
  },
  sheetIcon: {
    width: 46,
    height: 46,
    borderRadius: 16,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 11,
  },
  saleIcon: { backgroundColor: colors.redSoft },
  sheetTitleGroup: { flex: 1 },
  sheetEyebrow: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  sheetTitle: {
    color: colors.ink,
    fontSize: 21,
    fontWeight: "800",
    marginTop: 1,
  },
  closeButton: {
    width: 35,
    height: 35,
    borderRadius: 12,
    backgroundColor: colors.neutralSurface,
    alignItems: "center",
    justifyContent: "center",
  },
  formScroll: { flex: 1, minHeight: 0 },
  formContent: { paddingHorizontal: 19, paddingBottom: 100 },
  labelRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginTop: 13,
    marginBottom: 6,
  },
  label: { color: colors.text, fontSize: 11, fontWeight: "800" },
  input: {
    height: 47,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    backgroundColor: colors.card,
    paddingHorizontal: 13,
    color: colors.ink,
    fontSize: 14,
  },
  quantityRow: { flexDirection: "row", gap: 7 },
  quantityInput: { flex: 1, minWidth: 75 },
  unitChoices: { flex: 1.5, flexDirection: "row", gap: 4 },
  unitChoice: {
    flex: 1,
    minWidth: 0,
    borderRadius: 12,
    backgroundColor: colors.neutralSurface,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  selectedUnit: { backgroundColor: colors.greenSoft, borderColor: colors.successBorder },
  unitText: {
    color: colors.neutralText,
    fontSize: 9,
    fontWeight: "700",
    textAlign: "center",
  },
  selectedUnitText: { color: colors.green },
  rateRow: { flexDirection: "row", gap: 7 },
  rateInput: { flex: 1 },
  rateChoices: { flex: 1.5, flexDirection: "row", gap: 5 },
  rateChoice: {
    flex: 1,
    borderRadius: 12,
    backgroundColor: colors.neutralSurface,
    borderWidth: 1,
    borderColor: "transparent",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  selectedRate: { backgroundColor: colors.forest, borderColor: colors.forest },
  rateChoiceText: { color: colors.neutralText, fontSize: 10, fontWeight: "800" },
  selectedRateText: { color: colors.white },
  conversion: {
    minHeight: 38,
    borderRadius: 11,
    backgroundColor: colors.greenSoft,
    marginTop: 9,
    paddingHorizontal: 11,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  conversionText: { color: colors.green, fontWeight: "700", fontSize: 11 },
  saleTotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 12,
    padding: 13,
    borderRadius: 13,
    backgroundColor: colors.redSoft,
  },
  saleTotalLabel: { color: colors.red, fontSize: 11, fontWeight: "700" },
  saleTotalValue: { color: colors.red, fontSize: 16, fontWeight: "800" },
  footer: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 19,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderTopColor: colors.line,
    backgroundColor: colors.paper,
  },
  saveButton: {
    minHeight: 51,
    borderRadius: 15,
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saleSaveButton: { backgroundColor: colors.red },
  saveButtonText: { color: colors.white, fontSize: 14, fontWeight: "800" },
  });
}
