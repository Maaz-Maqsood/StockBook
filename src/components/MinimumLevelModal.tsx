import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { Translate } from "../data/translations";
import type { Language } from "../types/ledger";
import { colors } from "../theme/colors";

type Props = {
  itemName: string;
  startingValue: number;
  language: Language;
  t: Translate;
  onClose: () => void;
  onSave: (value: number) => void;
};

export function MinimumLevelModal({
  itemName,
  startingValue,
  language,
  t,
  onClose,
  onSave,
}: Props) {
  const [value, setValue] = useState(startingValue ? String(startingValue) : "");
  const isUrdu = language === "ur";
  const save = () => {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0) {
      Alert.alert(t("invalidMinimumTitle"), t("invalidMinimumMessage"));
      return;
    }
    onSave(parsed);
  };

  return (
    <Modal visible animationType="slide" transparent onRequestClose={onClose}>
      <View style={styles.backdrop}>
        <View style={styles.sheet}>
          <View style={styles.handle} />
          <View style={[styles.heading, isUrdu && styles.rtl]}>
            <View style={styles.iconBox}>
              <MaterialCommunityIcons name="bell-badge-outline" size={21} color={colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.eyebrow, isUrdu && styles.rtlText]}>{itemName}</Text>
              <Text style={[styles.title, isUrdu && styles.rtlText]}>{t("editMinimum")}</Text>
            </View>
            <TouchableOpacity style={styles.close} onPress={onClose}>
              <MaterialCommunityIcons name="close" size={18} color={colors.ink} />
            </TouchableOpacity>
          </View>
          <Text style={[styles.hint, isUrdu && styles.rtlText]}>{t("minimumHint")}</Text>
          <View style={[styles.inputRow, isUrdu && styles.rtl]}>
            <TextInput
              style={styles.input}
              value={value}
              onChangeText={setValue}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor="#A6AFA9"
              autoFocus
            />
            <Text style={styles.unit}>{isUrdu ? "کلو" : "KG"}</Text>
          </View>
          <View style={styles.buttons}>
            <TouchableOpacity style={styles.clearButton} onPress={() => onSave(0)}>
              <Text style={styles.clearText}>{t("clearMinimum")}</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.saveButton} onPress={save}>
              <Text style={styles.saveText}>{t("saveMinimum")}</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(10,28,21,0.5)" },
  sheet: { backgroundColor: colors.paper, borderTopLeftRadius: 26, borderTopRightRadius: 26, padding: 20, paddingBottom: 28 },
  handle: { width: 38, height: 4, borderRadius: 2, alignSelf: "center", backgroundColor: "#D5DDD4", marginBottom: 16 },
  heading: { flexDirection: "row", alignItems: "center", gap: 10 },
  rtl: { flexDirection: "row-reverse" },
  rtlText: { textAlign: "right", writingDirection: "rtl" },
  iconBox: { width: 43, height: 43, borderRadius: 14, alignItems: "center", justifyContent: "center", backgroundColor: colors.greenSoft },
  eyebrow: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  title: { color: colors.ink, fontSize: 18, fontWeight: "800", marginTop: 2 },
  close: { width: 34, height: 34, borderRadius: 11, backgroundColor: "#E9ECE4", alignItems: "center", justifyContent: "center" },
  hint: { color: colors.muted, fontSize: 12, lineHeight: 18, marginTop: 16 },
  inputRow: { flexDirection: "row", alignItems: "center", gap: 10, marginTop: 14 },
  input: { flex: 1, height: 50, borderRadius: 13, borderWidth: 1, borderColor: colors.line, backgroundColor: "#fff", paddingHorizontal: 13, color: colors.ink, fontSize: 16 },
  unit: { color: colors.muted, fontWeight: "800", fontSize: 13, minWidth: 35 },
  buttons: { flexDirection: "row", gap: 8, marginTop: 17 },
  clearButton: { flex: 1, minHeight: 46, borderRadius: 13, backgroundColor: "#ECEDE6", alignItems: "center", justifyContent: "center" },
  clearText: { color: colors.muted, fontWeight: "700", fontSize: 11 },
  saveButton: { flex: 1.2, minHeight: 46, borderRadius: 13, backgroundColor: colors.green, alignItems: "center", justifyContent: "center" },
  saveText: { color: "#fff", fontWeight: "800", fontSize: 12 },
});
