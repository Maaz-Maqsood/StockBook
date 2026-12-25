import { MaterialCommunityIcons } from "@expo/vector-icons";
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import type { Translate } from "../data/translations";
import type { Language } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";

type Props = {
  visible: boolean;
  count: number;
  language: Language;
  t: Translate;
  busy: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

export function RestoreBackupModal({
  visible,
  count,
  language,
  t,
  busy,
  onCancel,
  onConfirm,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const isUrdu = language === "ur";

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={onCancel}
    >
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <View style={styles.iconBox}>
            <MaterialCommunityIcons
              name="backup-restore"
              size={24}
              color={colors.red}
            />
          </View>
          <Text style={[styles.title, isUrdu && styles.rtlText]}>
            {t("restoreConfirmTitle")}
          </Text>
          <Text style={[styles.message, isUrdu && styles.rtlText]}>
            {t("restoreConfirmMessage").replace("{count}", String(count))}
          </Text>
          <View style={[styles.actions, isUrdu && styles.rtl]}>
            <TouchableOpacity
              accessibilityRole="button"
              disabled={busy}
              style={[styles.cancelButton, busy && styles.disabledButton]}
              onPress={onCancel}
            >
              <Text style={[styles.cancelText, isUrdu && styles.rtlText]}>
                {t("cancel")}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ disabled: busy }}
              disabled={busy}
              style={[styles.confirmButton, busy && styles.disabledButton]}
              onPress={onConfirm}
            >
              {busy ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Text style={[styles.confirmText, isUrdu && styles.rtlText]}>
                  {t("restoreConfirmAction")}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      justifyContent: "center",
      padding: 24,
      backgroundColor: "rgba(10,28,21,0.62)",
    },
    card: {
      width: "100%",
      maxWidth: 390,
      alignSelf: "center",
      alignItems: "center",
      borderRadius: 24,
      backgroundColor: colors.paper,
      padding: 22,
    },
    iconBox: {
      width: 54,
      height: 54,
      borderRadius: 18,
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: colors.redSoft,
      marginBottom: 14,
    },
    title: {
      color: colors.ink,
      fontSize: 19,
      fontWeight: "800",
      textAlign: "center",
    },
    message: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 21,
      textAlign: "center",
      marginTop: 8,
    },
    actions: {
      width: "100%",
      flexDirection: "row",
      gap: 9,
      marginTop: 22,
    },
    cancelButton: {
      flex: 1,
      minHeight: 46,
      borderRadius: 13,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    confirmButton: {
      flex: 1.2,
      minHeight: 46,
      borderRadius: 13,
      backgroundColor: colors.red,
      alignItems: "center",
      justifyContent: "center",
    },
    cancelText: { color: colors.text, fontWeight: "700", fontSize: 12 },
    confirmText: { color: colors.white, fontWeight: "800", fontSize: 12 },
    disabledButton: { opacity: 0.6 },
    rtl: { flexDirection: "row-reverse" },
    rtlText: {
      fontFamily: urduFontFamily,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: 24,
    },
  });
}
