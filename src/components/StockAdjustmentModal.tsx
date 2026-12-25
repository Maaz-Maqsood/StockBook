import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { Translate } from "../data/translations";
import type { Language, StockAdjustment, Transaction } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";
import {
  formatInputDate,
  getStockOnDate,
  normalizeDate,
  today,
  formatUnitQuantity,
} from "../utils/ledger";

type Props = {
  language: Language;
  t: Translate;
  transactions: Transaction[];
  onClose: () => void;
  onSave: (adjustment: StockAdjustment) => void;
};

export function StockAdjustmentModal({
  language,
  t,
  transactions,
  onClose,
  onSave,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [item, setItem] = useState("");
  const [date, setDate] = useState(formatInputDate(today()));
  const [quantity, setQuantity] = useState("");
  const [direction, setDirection] =
    useState<StockAdjustment["direction"]>("increase");
  const [reason, setReason] = useState("");
  const isUrdu = language === "ur";

  const save = () => {
    const cleanItem = item.trim();
    const cleanReason = reason.trim();
    const normalizedDate = normalizeDate(date);
    const quantityUnits = Number(quantity);
    if (
      !cleanItem ||
      !cleanReason ||
      !normalizedDate ||
      !Number.isFinite(quantityUnits) ||
      quantityUnits <= 0
    ) {
      Alert.alert(
        t("adjustmentMissingTitle"),
        !normalizedDate ? t("invalidDate") : t("adjustmentMissingMessage"),
      );
      return;
    }

    if (direction === "decrease") {
      const available = Math.max(
        0,
        getStockOnDate(transactions, cleanItem, normalizedDate),
      );
      if (quantityUnits > available) {
        Alert.alert(
          t("adjustmentTooLargeTitle"),
          t("adjustmentTooLargeMessage").replace(
            "{quantity}",
            formatUnitQuantity(available, t("unit"), t("units")),
          ),
        );
        return;
      }
    }

    onSave({
      id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      date: normalizedDate,
      item: cleanItem,
      type: "adjustment",
      quantity: quantityUnits,
      direction,
      reason: cleanReason,
    });
  };

  return (
    <Modal
      visible
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={[styles.heading, isUrdu && styles.rtl]}>
            <View style={styles.iconBox}>
              <MaterialCommunityIcons
                name="scale-balance"
                size={21}
                color={colors.green}
              />
            </View>
            <Text
              style={[styles.title, isUrdu && styles.rtlText, styles.flex]}
            >
              {t("adjustStock")}
            </Text>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t("cancel")}
              style={styles.close}
              onPress={onClose}
            >
              <MaterialCommunityIcons
                name="close"
                size={18}
                color={colors.ink}
              />
            </TouchableOpacity>
          </View>
          <ScrollView
            style={styles.form}
            contentContainerStyle={styles.formContent}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.label, isUrdu && styles.rtlText]}>
              {t("itemName")}
            </Text>
            <TextInput
              accessibilityLabel={t("itemName")}
              style={[styles.input, isUrdu && styles.rtlText]}
              value={item}
              onChangeText={setItem}
              placeholder={t("itemName")}
              placeholderTextColor={colors.placeholder}
            />
            <Text style={[styles.label, isUrdu && styles.rtlText]}>
              {t("date")}
            </Text>
            <TextInput
              accessibilityLabel={t("date")}
              style={styles.input}
              value={date}
              onChangeText={setDate}
              placeholder="DD/MM/YYYY"
              placeholderTextColor={colors.placeholder}
            />
            <Text style={[styles.label, isUrdu && styles.rtlText]}>
              {t("adjustmentDirection")}
            </Text>
            <View style={[styles.directionRow, isUrdu && styles.rtl]}>
              {(["increase", "decrease"] as const).map((option) => (
                <TouchableOpacity
                  key={option}
                  accessibilityRole="button"
                  accessibilityState={{ selected: direction === option }}
                  style={[
                    styles.directionButton,
                    direction === option && styles.selectedDirection,
                  ]}
                  onPress={() => setDirection(option)}
                >
                  <Text
                    style={[
                      styles.directionText,
                      direction === option && styles.selectedDirectionText,
                      isUrdu && styles.rtlText,
                    ]}
                  >
                    {option === "increase"
                      ? t("adjustmentIncrease")
                      : t("adjustmentDecrease")}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <Text style={[styles.label, isUrdu && styles.rtlText]}>
              {t("quantity")} ({t("units")})
            </Text>
            <TextInput
              accessibilityLabel={t("quantity")}
              style={styles.input}
              value={quantity}
              onChangeText={setQuantity}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={colors.placeholder}
            />
            <Text style={[styles.label, isUrdu && styles.rtlText]}>
              {t("adjustmentReason")}
            </Text>
            <TextInput
              accessibilityLabel={t("adjustmentReason")}
              style={[styles.input, isUrdu && styles.rtlText]}
              value={reason}
              onChangeText={setReason}
              maxLength={120}
              placeholder={t("adjustmentReasonPlaceholder")}
              placeholderTextColor={colors.placeholder}
            />
            <Text style={[styles.hint, isUrdu && styles.rtlText]}>
              {t("adjustmentHint")}
            </Text>
          </ScrollView>
          <TouchableOpacity style={styles.saveButton} onPress={save}>
            <Text style={[styles.saveText, isUrdu && styles.rtlText]}>
              {t("saveAdjustment")}
            </Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: "flex-end",
      backgroundColor: "rgba(10,28,21,0.5)",
    },
    sheet: {
      maxHeight: "92%",
      backgroundColor: colors.paper,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      paddingHorizontal: 20,
      paddingBottom: 24,
    },
    handle: {
      width: 38,
      height: 4,
      borderRadius: 2,
      alignSelf: "center",
      backgroundColor: colors.line,
      marginTop: 12,
      marginBottom: 16,
    },
    heading: {
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      marginBottom: 12,
    },
    iconBox: {
      width: 43,
      height: 43,
      borderRadius: 14,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.greenSoft,
    },
    title: { color: colors.ink, fontSize: 18, fontWeight: "800" },
    flex: { flex: 1 },
    close: {
      width: 34,
      height: 34,
      borderRadius: 11,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    form: { flexShrink: 1 },
    formContent: { paddingBottom: 16 },
    label: {
      color: colors.text,
      fontSize: 11,
      fontWeight: "700",
      marginTop: 12,
      marginBottom: 6,
    },
    input: {
      minHeight: 47,
      borderRadius: 13,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      backgroundColor: colors.card,
      paddingHorizontal: 13,
      color: colors.ink,
      fontSize: 14,
    },
    directionRow: { flexDirection: "row", gap: 8 },
    directionButton: {
      flex: 1,
      minHeight: 43,
      borderRadius: 12,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
      paddingHorizontal: 8,
    },
    selectedDirection: { backgroundColor: colors.green },
    directionText: { color: colors.neutralText, fontSize: 12, fontWeight: "700" },
    selectedDirectionText: { color: colors.white },
    hint: {
      color: colors.muted,
      fontSize: 10,
      lineHeight: 16,
      marginTop: 10,
    },
    saveButton: {
      minHeight: 48,
      borderRadius: 14,
      backgroundColor: colors.green,
      alignItems: "center",
      justifyContent: "center",
      marginTop: 12,
    },
    saveText: { color: colors.white, fontSize: 13, fontWeight: "800" },
    rtl: { flexDirection: "row-reverse" },
    rtlText: {
      fontFamily: urduFontFamily,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: 22,
    },
  });
}
