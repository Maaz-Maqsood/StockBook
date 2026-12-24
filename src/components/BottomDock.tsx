import { MaterialCommunityIcons } from "@expo/vector-icons";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import type { Translate } from "../data/translations";
import type { Language, Screen } from "../types/ledger";
import { colors } from "../theme/colors";

type Props = {
  screen: Screen;
  language: Language;
  t: Translate;
  onNavigate: (screen: Screen) => void;
  onAdd: (type: "purchase" | "sale") => void;
};

const tabs: { key: Screen; icon: "view-dashboard-outline" | "warehouse" | "text-box-outline"; label: "home" | "stock" | "history" }[] = [
  { key: "dashboard", icon: "view-dashboard-outline", label: "home" },
  { key: "stock", icon: "warehouse", label: "stock" },
  { key: "history", icon: "text-box-outline", label: "history" },
];

export function BottomDock({ screen, language, t, onNavigate, onAdd }: Props) {
  return (
    <View style={styles.dock}>
      <View style={[styles.actions, language === "ur" && styles.rtl]}>
        <TouchableOpacity style={styles.purchaseButton} onPress={() => onAdd("purchase")}>
          <MaterialCommunityIcons name="plus" size={19} color="#fff" />
          <MaterialCommunityIcons name="basket-plus-outline" size={18} color="#fff" />
          <Text style={styles.purchaseText}>{t("add")} {t("purchase")}</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.saleButton} onPress={() => onAdd("sale")}>
          <MaterialCommunityIcons name="basket-minus-outline" size={18} color={colors.red} />
          <Text style={styles.saleText}>{t("add")} {t("sale")}</Text>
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
                color={active ? colors.green : "#98A29B"}
              />
              <Text style={[styles.tabLabel, active && styles.activeLabel]}>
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

const styles = StyleSheet.create({
  dock: {
    backgroundColor: colors.card,
    paddingHorizontal: 15,
    paddingTop: 10,
    paddingBottom: 15,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    borderTopWidth: 1,
    borderColor: "rgba(25,55,42,0.07)",
    shadowColor: "#18382B",
    shadowOffset: { width: 0, height: -5 },
    shadowOpacity: 0.06,
    shadowRadius: 15,
    elevation: 10,
  },
  actions: { flexDirection: "row", gap: 9, marginBottom: 9 },
  rtl: { flexDirection: "row-reverse" },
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
  purchaseText: { color: "#fff", fontWeight: "800", fontSize: 12 },
  saleButton: {
    flex: 0.85,
    minHeight: 47,
    borderRadius: 15,
    backgroundColor: "#F7EDE9",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
    borderWidth: 1,
    borderColor: "#EED8D0",
  },
  saleText: { color: colors.red, fontWeight: "800", fontSize: 12 },
  tabs: { flexDirection: "row", justifyContent: "space-around" },
  tab: { flex: 1, minHeight: 43, alignItems: "center", justifyContent: "center", gap: 2 },
  tabLabel: { color: "#909B94", fontSize: 10, fontWeight: "700" },
  activeLabel: { color: colors.green },
  activeDot: { position: "absolute", bottom: -8, width: 15, height: 3, borderRadius: 2, backgroundColor: colors.gold },
});
