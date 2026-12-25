import { MaterialCommunityIcons } from "@expo/vector-icons";
import React, { useState } from "react";
import {
  Alert,
  Image,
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
import type { Language } from "../types/ledger";
import type { ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";

type Props = {
  visible: boolean;
  language: Language;
  t: Translate;
  initialName?: string;
  onClose?: () => void;
  onSave: (name: string) => Promise<void>;
};

export function BusinessNameSetupModal({
  visible,
  language,
  t,
  initialName = "",
  onClose,
  onSave,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [name, setName] = useState(initialName);
  const [saving, setSaving] = useState(false);
  const isUrdu = language === "ur";

  const save = async () => {
    const cleanName = name.trim();
    if (!cleanName || saving) return;

    setSaving(true);
    try {
      await onSave(cleanName);
    } catch (error) {
      console.error("Could not save the business name.", error);
      Alert.alert(t("businessNameSaveErrorTitle"), t("businessNameSaveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="fade"
      transparent
      onRequestClose={() => onClose?.()}
    >
      <KeyboardAvoidingView
        style={styles.backdrop}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.card}>
            <View style={styles.logoRow}>
              <Image
                source={require("../../assets/icon.png")}
                style={styles.logo}
                resizeMode="contain"
              />
              {onClose && (
                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel={t("cancel")}
                  style={styles.closeButton}
                  onPress={onClose}
                >
                  <MaterialCommunityIcons
                    name="close"
                    size={19}
                    color={colors.ink}
                  />
                </TouchableOpacity>
              )}
            </View>
            <Text style={[styles.title, isUrdu && styles.rtlText]}>
              {t("businessNameTitle")}
            </Text>
            <Text style={[styles.description, isUrdu && styles.rtlText]}>
              {t("businessNameDescription")}
            </Text>
            <View style={[styles.labelRow, isUrdu && styles.rtl]}>
              <MaterialCommunityIcons
                name="storefront-outline"
                size={17}
                color={colors.green}
              />
              <Text style={[styles.label, isUrdu && styles.rtlText]}>
                {t("businessNameLabel")}
              </Text>
            </View>
            <TextInput
              accessibilityLabel={t("businessNameLabel")}
              autoFocus
              autoCapitalize="words"
              maxLength={60}
              onChangeText={setName}
              onSubmitEditing={save}
              placeholder={t("businessNamePlaceholder")}
              placeholderTextColor={colors.placeholder}
              returnKeyType="done"
              style={[styles.input, isUrdu && styles.rtlText]}
              value={name}
            />
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityState={{ disabled: !name.trim() || saving }}
              disabled={!name.trim() || saving}
              onPress={save}
              style={[
                styles.saveButton,
                (!name.trim() || saving) && styles.disabledButton,
                isUrdu && styles.rtl,
              ]}
            >
              <Text style={[styles.saveText, isUrdu && styles.rtlText]}>
                {t("businessNameSave")}
              </Text>
              <MaterialCommunityIcons
                name={isUrdu ? "arrow-left" : "arrow-right"}
                size={19}
                color={colors.white}
              />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(10,28,21,0.68)",
    },
    content: {
      flexGrow: 1,
      justifyContent: "center",
      padding: 24,
    },
    card: {
      width: "100%",
      maxWidth: 420,
      alignSelf: "center",
      borderRadius: 26,
      backgroundColor: colors.paper,
      padding: 24,
      alignItems: "center",
    },
    logoRow: {
      width: "100%",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 18,
    },
    logo: {
      width: 76,
      height: 76,
      borderRadius: 20,
    },
    closeButton: {
      position: "absolute",
      right: 0,
      top: 0,
      width: 36,
      height: 36,
      borderRadius: 12,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    title: {
      color: colors.ink,
      fontSize: 22,
      fontWeight: "800",
      textAlign: "center",
    },
    description: {
      color: colors.muted,
      fontSize: 13,
      lineHeight: 20,
      textAlign: "center",
      marginTop: 8,
      marginBottom: 24,
    },
    labelRow: {
      width: "100%",
      flexDirection: "row",
      alignItems: "center",
      gap: 7,
      marginBottom: 8,
    },
    label: {
      color: colors.text,
      fontSize: 12,
      fontWeight: "700",
    },
    input: {
      width: "100%",
      height: 52,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      backgroundColor: colors.card,
      paddingHorizontal: 14,
      color: colors.ink,
      fontSize: 15,
    },
    saveButton: {
      width: "100%",
      minHeight: 50,
      borderRadius: 15,
      backgroundColor: colors.green,
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      marginTop: 16,
    },
    disabledButton: {
      opacity: 0.5,
    },
    saveText: {
      color: colors.white,
      fontSize: 14,
      fontWeight: "800",
    },
    rtl: {
      flexDirection: "row-reverse",
    },
    rtlText: {
      fontFamily: urduFontFamily,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: 24,
    },
  });
}
