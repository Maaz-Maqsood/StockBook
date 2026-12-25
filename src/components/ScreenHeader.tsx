import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Language } from "../types/ledger";
import type { ThemeMode } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import type { Translate } from "../data/translations";
import { urduFontFamily } from "../theme/typography";

type Props = {
  language: Language;
  themeMode: ThemeMode;
  t: Translate;
  title: string;
  subtitle: string;
  onEditBusinessName: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
};

export function ScreenHeader({
  language,
  themeMode,
  t,
  title,
  subtitle,
  onEditBusinessName,
  onToggleLanguage,
  onToggleTheme,
}: Props) {
  const isUrdu = language === "ur";
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={[styles.container, isUrdu && styles.rtl]}>
      <View style={styles.brandMark}>
        <Image
          source={require("../../assets/icon.png")}
          style={styles.brandLogo}
          resizeMode="contain"
        />
      </View>
      <View style={styles.titleBlock}>
        <Text
          style={[
            styles.title,
            isUrdu && styles.rtlText,
            isUrdu && styles.rtlTitle,
          ]}
        >
          {title}
        </Text>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t("editBusinessName")}
          style={[styles.subtitleRow, isUrdu && styles.rtl]}
          onPress={onEditBusinessName}
        >
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.subtitle, isUrdu && styles.rtlText]}
          >
            {subtitle}
          </Text>
          <MaterialCommunityIcons
            name="pencil-outline"
            size={12}
            color={colors.headerMuted}
          />
        </TouchableOpacity>
      </View>
      <View style={styles.headerActions}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            themeMode === "dark"
              ? t("switchToLightTheme")
              : t("switchToDarkTheme")
          }
          style={styles.themeButton}
          onPress={onToggleTheme}
        >
          <MaterialCommunityIcons
            name={themeMode === "dark" ? "white-balance-sunny" : "weather-night"}
            size={18}
            color={colors.ink}
          />
        </TouchableOpacity>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={
            isUrdu ? "انگریزی میں تبدیل کریں" : "Switch to Urdu"
          }
          style={styles.languageButton}
          onPress={onToggleLanguage}
        >
          <MaterialCommunityIcons name="translate" size={16} color={colors.ink} />
          <Text style={styles.languageText}>{isUrdu ? "EN" : "اردو"}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

function createStyles(colors: import("../theme/colors").ThemeColors) {
  return StyleSheet.create({
  container: {
    minHeight: 82,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(255,255,255,0.1)",
  },
  rtl: { flexDirection: "row-reverse" },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlTitle: { lineHeight: 34 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 7 },
  brandMark: {
    width: 48,
    height: 48,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    backgroundColor: "rgba(255,255,255,0.07)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.1)",
  },
  brandLogo: {
    width: 43,
    height: 43,
  },
  titleBlock: { flex: 1 },
  title: {
    color: "#FFFFFF",
    fontSize: 21,
    fontWeight: "800",
    letterSpacing: -0.35,
  },
  subtitle: {
    color: colors.forestText,
    fontSize: 11,
    fontWeight: "600",
    marginTop: 3,
  },
  subtitleRow: {
    alignSelf: "flex-start",
    maxWidth: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  languageButton: {
    height: 38,
    minWidth: 58,
    borderRadius: 18,
    backgroundColor: colors.greenSoft,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    paddingHorizontal: 10,
  },
  themeButton: {
    width: 38,
    height: 38,
    borderRadius: 18,
    backgroundColor: colors.greenSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  languageText: { color: colors.ink, fontWeight: "800", fontSize: 12 },
  });
}
