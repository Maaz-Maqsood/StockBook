import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Language } from "../types/ledger";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import type { Translate } from "../data/translations";
import { urduFontFamily } from "../theme/typography";

type Props = {
  language: Language;
  t: Translate;
  title: string;
  subtitle: string;
  onOpenSettings: () => void;
};

export function ScreenHeader({
  language,
  t,
  title,
  subtitle,
  onOpenSettings,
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
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.85}
          style={[
            styles.title,
            isUrdu && styles.rtlText,
            isUrdu && styles.rtlTitle,
          ]}
        >
          {title}
        </Text>
        <View style={[styles.subtitleRow, isUrdu && styles.rtl]}>
          <Text
            numberOfLines={1}
            ellipsizeMode="tail"
            style={[styles.subtitle, isUrdu && styles.rtlText]}
          >
            {subtitle}
          </Text>
        </View>
      </View>
      <View style={styles.headerActions}>
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel={t("settingsTitle")}
          style={styles.settingsButton}
          onPress={onOpenSettings}
        >
          <MaterialCommunityIcons
            name="cog-outline"
            size={21}
            color={colors.gold}
          />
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
  settingsButton: {
    width: 42,
    height: 42,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "rgba(229,188,108,0.36)",
    backgroundColor: "rgba(229,188,108,0.08)",
    alignItems: "center",
    justifyContent: "center",
  },
  });
}
