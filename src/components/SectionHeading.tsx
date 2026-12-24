import { StyleSheet, Text, View } from "react-native";
import type { Language } from "../types/ledger";
import { colors } from "../theme/colors";

type Props = {
  title: string;
  eyebrow?: string;
  language: Language;
  action?: React.ReactNode;
};

export function SectionHeading({ title, eyebrow, language, action }: Props) {
  const isUrdu = language === "ur";
  return (
    <View style={[styles.row, isUrdu && styles.rtl]}>
      <View style={styles.copy}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text style={[styles.title, isUrdu && styles.rtlText]}>{title}</Text>
      </View>
      {action}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
    marginTop: 25,
  },
  rtl: { flexDirection: "row-reverse" },
  copy: { flex: 1 },
  eyebrow: {
    color: colors.green,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.6,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: { color: colors.text, fontSize: 17, fontWeight: "800" },
  rtlText: { textAlign: "right", writingDirection: "rtl" },
});
