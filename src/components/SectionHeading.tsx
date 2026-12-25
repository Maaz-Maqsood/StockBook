import { StyleSheet, Text, View } from "react-native";
import type { Language } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";

type Props = {
  title: string;
  eyebrow?: string;
  language: Language;
  action?: React.ReactNode;
};

export function SectionHeading({ title, eyebrow, language, action }: Props) {
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";
  return (
    <View style={[styles.row, isUrdu && styles.rtl]}>
      <View style={styles.copy}>
        {eyebrow ? (
          <Text style={[styles.eyebrow, isUrdu && styles.rtlText]}>
            {eyebrow}
          </Text>
        ) : null}
        <Text
          style={[
            styles.title,
            isUrdu && styles.rtlText,
            isUrdu && styles.rtlTitle,
          ]}
        >
          {title}
        </Text>
      </View>
      {action}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: 27,
  },
  rtl: { flexDirection: "row-reverse" },
  copy: { flex: 1 },
  eyebrow: {
    color: colors.green,
    fontSize: 9,
    fontWeight: "800",
    letterSpacing: 1.8,
    textTransform: "uppercase",
    marginBottom: 4,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: -0.25,
  },
  rtlText: {
    fontFamily: urduFontFamily,
    textAlign: "right",
    writingDirection: "rtl",
    lineHeight: 22,
  },
  rtlTitle: { lineHeight: 30 },
  });
}
