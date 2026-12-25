import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Translate } from "../data/translations";
import type { Language, Screen } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";

type Props = {
  screen: Screen;
  language: Language;
  t: Translate;
  onNavigate: (screen: Screen) => void;
  onAdd: (type: "purchase" | "sale") => void;
};

const tabs: {
  key: Screen;
  icon:
    | "view-dashboard-outline"
    | "warehouse"
    | "text-box-outline"
    | "chart-box-outline";
  label: "home" | "stock" | "history" | "reports";
}[] = [
  { key: "dashboard", icon: "view-dashboard-outline", label: "home" },
  { key: "stock", icon: "warehouse", label: "stock" },
  { key: "history", icon: "text-box-outline", label: "history" },
  { key: "reports", icon: "chart-box-outline", label: "reports" },
];

export function BottomDock({ screen, language, t, onNavigate, onAdd }: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <View style={styles.dock}>
      <View style={[styles.actions, language === "ur" && styles.rtl]}>
        <TouchableOpacity
          style={styles.purchaseButton}
          onPress={() => onAdd("purchase")}
        >
          <MaterialCommunityIcons name="plus" size={19} color={colors.white} />
          <MaterialCommunityIcons
            name="basket-plus-outline"
            size={18}
            color={colors.white}
          />
          <Text
            style={[styles.purchaseText, language === "ur" && styles.urduText]}
          >
            {t("purchaseAction")}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.saleButton}
          onPress={() => onAdd("sale")}
        >
          <MaterialCommunityIcons
            name="basket-minus-outline"
            size={18}
            color={colors.red}
          />
          <Text style={[styles.saleText, language === "ur" && styles.urduText]}>
            {t("saleAction")}
          </Text>
        </TouchableOpacity>
      </View>
      <View style={[styles.tabs, language === "ur" && styles.rtl]}>
        {tabs.map((tab) => {
          const active = tab.key === screen;
          return (
            <TouchableOpacity
              key={tab.key}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={styles.tab}
              onPress={() => onNavigate(tab.key)}
            >
              <MaterialCommunityIcons
                name={tab.icon}
                size={20}
                color={active ? colors.green : colors.muted}
              />
              <Text
                style={[
                  styles.tabLabel,
                  active && styles.activeLabel,
                  language === "ur" && styles.urduText,
                ]}
              >
                {t(tab.label)}
              </Text>
              {active ? <View style={styles.activeDot} /> : null}
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  dock: {
    backgroundColor: colors.card,
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 15,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: colors.line,
    shadowColor: colors.shadow,
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 10,
  },
  actions: { flexDirection: "row", gap: 9, marginBottom: 9 },
  rtl: { flexDirection: "row-reverse" },
  urduText: {
    fontFamily: urduFontFamily,
    writingDirection: "rtl",
    lineHeight: 22,
  },
  purchaseButton: {
    flex: 1.15,
    minHeight: 47,
    borderRadius: 15,
    backgroundColor: colors.green,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  purchaseText: { color: colors.white, fontWeight: "800", fontSize: 12 },
  saleButton: {
    flex: 0.85,
    minHeight: 47,
    borderRadius: 15,
    backgroundColor: colors.redSurface,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: colors.neutralBorder,
  },
  saleText: { color: colors.red, fontWeight: "800", fontSize: 12 },
  tabs: { flexDirection: "row", justifyContent: "space-around" },
  tab: {
    flex: 1,
    minHeight: 43,
    alignItems: "center",
    justifyContent: "center",
    gap: 2,
  },
  tabLabel: { color: colors.muted, fontSize: 10, fontWeight: "700" },
  activeLabel: { color: colors.green },
  activeDot: {
    position: "absolute",
    bottom: -8,
    width: 15,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.gold,
  },
  });
}
