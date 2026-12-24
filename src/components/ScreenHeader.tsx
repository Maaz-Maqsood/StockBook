import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Language } from "../types/ledger";
import { colors } from "../theme/colors";

type Props = {
  language: Language;
  title: string;
  subtitle: string;
  onToggleLanguage: () => void;
};

export function ScreenHeader({
  language,
  title,
  subtitle,
  onToggleLanguage,
}: Props) {
  const isUrdu = language === "ur";
  return (
    <View style={[styles.container, isUrdu && styles.rtl]}>
      <View style={styles.brandMark}>
        <MaterialCommunityIcons name="storefront-outline" size={23} color={colors.gold} />
      </View>
      <View style={styles.titleBlock}>
        <Text style={[styles.title, isUrdu && styles.rtlText]}>{title}</Text>
        <Text style={[styles.subtitle, isUrdu && styles.rtlText]}>{subtitle}</Text>
      </View>
      <TouchableOpacity
        accessibilityRole="button"
        accessibilityLabel={isUrdu ? "Switch to English" : "اردو میں تبدیل کریں"}
        style={styles.languageButton}
        onPress={onToggleLanguage}
      >
        <MaterialCommunityIcons name="translate" size={16} color={colors.ink} />
        <Text style={styles.languageText}>{isUrdu ? "EN" : "اردو"}</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    minHeight: 76,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 10,
  },
  rtl: { flexDirection: "row-reverse" },
  rtlText: { textAlign: "right", writingDirection: "rtl" },
  brandMark: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.12)",
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
  },
  titleBlock: { flex: 1 },
  title: { color: "#FFFFFF", fontSize: 20, fontWeight: "800" },
  subtitle: { color: "rgba(255,255,255,0.62)", fontSize: 11, marginTop: 2 },
  languageButton: {
    height: 36,
    minWidth: 58,
    borderRadius: 18,
    backgroundColor: "#E6F0E7",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  languageText: { color: colors.ink, fontWeight: "800", fontSize: 12 },
});
