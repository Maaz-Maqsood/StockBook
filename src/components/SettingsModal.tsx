import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useMemo, useState, type ComponentProps } from "react";
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import type { CurrencyCode } from "../data/currencies";
import { currencies } from "../data/currencies";
import type { Translate } from "../data/translations";
import type { Language } from "../types/ledger";
import type { ThemeMode, ThemeColors } from "../theme/colors";
import { useTheme, useThemeStyles } from "../theme/ThemeContext";
import { urduFontFamily } from "../theme/typography";

type IconName = ComponentProps<typeof MaterialCommunityIcons>["name"];

type Props = {
  visible: boolean;
  businessName: string;
  currency: CurrencyCode;
  currencyLoaded: boolean;
  language: Language;
  themeMode: ThemeMode;
  t: Translate;
  onClose: () => void;
  onSelectCurrency: (currency: CurrencyCode) => Promise<boolean>;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
  onEditBusinessName: () => void;
};

const sortedCurrencies = [...currencies].sort((first, second) =>
  first.code === "PKR"
    ? -1
    : second.code === "PKR"
      ? 1
      : first.name.localeCompare(second.name),
);

export function SettingsModal({
  visible,
  businessName,
  currency,
  currencyLoaded,
  language,
  themeMode,
  t,
  onClose,
  onSelectCurrency,
  onToggleLanguage,
  onToggleTheme,
  onEditBusinessName,
}: Props) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  const [currencyPage, setCurrencyPage] = useState(false);
  const [query, setQuery] = useState("");
  const [selecting, setSelecting] = useState<CurrencyCode | null>(null);
  const isUrdu = language === "ur";
  const filteredCurrencies = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();
    if (!normalizedQuery) return sortedCurrencies;
    return sortedCurrencies.filter(
      (entry) =>
        entry.code.toLocaleLowerCase().includes(normalizedQuery) ||
        entry.name.toLocaleLowerCase().includes(normalizedQuery),
    );
  }, [query]);

  const close = () => {
    setCurrencyPage(false);
    setQuery("");
    onClose();
  };

  const returnToSettings = () => {
    setCurrencyPage(false);
    setQuery("");
  };

  const chooseCurrency = async (nextCurrency: CurrencyCode) => {
    setSelecting(nextCurrency);
    try {
      if (await onSelectCurrency(nextCurrency)) returnToSettings();
    } finally {
      setSelecting(null);
    }
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={currencyPage ? returnToSettings : close}
    >
      <View style={styles.backdrop}>
        <View
          style={[
            styles.sheet,
            currencyPage ? styles.currencySheet : styles.settingsSheet,
          ]}
        >
          <View style={styles.handleRow}>
            <View style={styles.handle} />
          </View>
          <View style={[styles.header, isUrdu && styles.rtl]}>
            {currencyPage && (
              <TouchableOpacity
                accessibilityRole="button"
                accessibilityLabel={t("settingsTitle")}
                style={styles.backButton}
                onPress={returnToSettings}
              >
                <MaterialCommunityIcons
                  name={isUrdu ? "arrow-right" : "arrow-left"}
                  size={19}
                  color={colors.ink}
                />
              </TouchableOpacity>
            )}
            <View style={styles.titleGroup}>
              <Text style={[styles.title, isUrdu && styles.rtlText]}>
                {currencyPage ? t("currencyPickerTitle") : t("settingsTitle")}
              </Text>
              <Text style={[styles.description, isUrdu && styles.rtlText]}>
                {currencyPage
                  ? t("currencyHelp")
                  : t("settingsDescription")}
              </Text>
            </View>
            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel={t("cancel")}
              style={styles.closeButton}
              onPress={close}
            >
              <MaterialCommunityIcons
                name="close"
                size={20}
                color={colors.ink}
              />
            </TouchableOpacity>
          </View>

          {currencyPage ? (
            <>
              <View style={[styles.searchBox, isUrdu && styles.rtl]}>
                <MaterialCommunityIcons
                  name="magnify"
                  size={18}
                  color={colors.muted}
                />
                <TextInput
                  accessibilityLabel={t("currencySearch")}
                  style={[styles.searchInput, isUrdu && styles.rtlText]}
                  placeholder={t("currencySearch")}
                  placeholderTextColor={colors.placeholder}
                  value={query}
                  onChangeText={setQuery}
                  autoCorrect={false}
                  autoCapitalize="none"
                />
              </View>
              <FlatList
                data={filteredCurrencies}
                keyExtractor={(entry) => entry.code}
                keyboardShouldPersistTaps="handled"
                contentContainerStyle={styles.currencyList}
                ListEmptyComponent={
                  <Text style={[styles.empty, isUrdu && styles.rtlText]}>
                    {t("currencyNoResults")}
                  </Text>
                }
                renderItem={({ item }) => {
                  const selected = currency === item.code;
                  const busy = selecting === item.code;
                  return (
                    <TouchableOpacity
                      accessibilityRole="button"
                      accessibilityState={{
                        selected,
                        disabled: selecting !== null,
                      }}
                      disabled={selecting !== null}
                      style={[
                        styles.currencyRow,
                        selected && styles.selectedRow,
                      ]}
                      onPress={() => void chooseCurrency(item.code)}
                    >
                      <View style={styles.codeBadge}>
                        <Text style={styles.code}>{item.code}</Text>
                      </View>
                      <Text
                        numberOfLines={1}
                        style={[styles.currencyName, isUrdu && styles.rtlText]}
                      >
                        {item.name}
                      </Text>
                      {busy ? (
                        <MaterialCommunityIcons
                          name="progress-clock"
                          size={18}
                          color={colors.green}
                        />
                      ) : selected ? (
                        <MaterialCommunityIcons
                          name="check-circle"
                          size={18}
                          color={colors.green}
                        />
                      ) : null}
                    </TouchableOpacity>
                  );
                }}
              />
            </>
          ) : (
            <View style={styles.settingsRows}>
              <SettingsRow
                icon="cash-multiple"
                title={t("settingsCurrency")}
                description={t("settingsCurrencyHint")}
                value={currency}
                isUrdu={isUrdu}
                disabled={!currencyLoaded}
                onPress={() => setCurrencyPage(true)}
              />
              <SettingsRow
                icon="translate"
                title={t("settingsLanguage")}
                description={t("settingsLanguageHint")}
                value={
                  language === "ur"
                    ? t("languageUrduName")
                    : t("languageEnglishName")
                }
                isUrdu={isUrdu}
                onPress={onToggleLanguage}
              />
              <SettingsRow
                icon="theme-light-dark"
                title={t("settingsTheme")}
                description={t("settingsThemeHint")}
                value={
                  themeMode === "dark" ? t("darkThemeName") : t("lightThemeName")
                }
                isUrdu={isUrdu}
                onPress={onToggleTheme}
              />
              <SettingsRow
                icon="storefront-outline"
                title={t("settingsBusinessName")}
                description={businessName || t("businessNameLabel")}
                value={t("edit")}
                isUrdu={isUrdu}
                onPress={onEditBusinessName}
              />
            </View>
          )}
        </View>
      </View>
    </Modal>
  );
}

function SettingsRow({
  icon,
  title,
  description,
  value,
  isUrdu,
  disabled = false,
  onPress,
}: {
  icon: IconName;
  title: string;
  description: string;
  value: string;
  isUrdu: boolean;
  disabled?: boolean;
  onPress: () => void;
}) {
  const { colors } = useTheme();
  const styles = useThemeStyles(createStyles);
  return (
    <TouchableOpacity
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      style={[
        styles.settingsRow,
        isUrdu && styles.rtl,
        disabled && styles.disabled,
      ]}
      onPress={onPress}
    >
      <View style={styles.rowIcon}>
        <MaterialCommunityIcons name={icon} size={19} color={colors.green} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={[styles.rowTitle, isUrdu && styles.rtlText]}>
          {title}
        </Text>
        <Text
          numberOfLines={1}
          style={[styles.rowDescription, isUrdu && styles.rtlText]}
        >
          {description}
        </Text>
      </View>
      <View style={[styles.rowTrailing, isUrdu && styles.rtl]}>
        <Text numberOfLines={1} style={styles.rowValue}>
          {value}
        </Text>
        <MaterialCommunityIcons
          name={isUrdu ? "chevron-left" : "chevron-right"}
          size={19}
          color={colors.muted}
        />
      </View>
    </TouchableOpacity>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(10,28,21,0.55)",
      justifyContent: "flex-end",
    },
    sheet: {
      maxHeight: "90%",
      backgroundColor: colors.paper,
      borderTopLeftRadius: 26,
      borderTopRightRadius: 26,
      overflow: "hidden",
      paddingBottom: 12,
    },
    settingsSheet: { paddingBottom: 18 },
    currencySheet: { height: "86%" },
    handleRow: { alignItems: "center", height: 18, justifyContent: "center" },
    handle: {
      width: 38,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.line,
    },
    header: {
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      paddingHorizontal: 18,
      paddingTop: 7,
      paddingBottom: 12,
    },
    rtl: { flexDirection: "row-reverse" },
    titleGroup: { flex: 1 },
    title: { color: colors.text, fontSize: 19, fontWeight: "800" },
    description: {
      color: colors.muted,
      fontSize: 10,
      lineHeight: 15,
      marginTop: 4,
    },
    rtlText: {
      fontFamily: urduFontFamily,
      textAlign: "right",
      writingDirection: "rtl",
      lineHeight: 22,
    },
    backButton: {
      width: 35,
      height: 35,
      borderRadius: 12,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    closeButton: {
      width: 35,
      height: 35,
      borderRadius: 12,
      backgroundColor: colors.neutralSurface,
      alignItems: "center",
      justifyContent: "center",
    },
    settingsRows: { paddingHorizontal: 18 },
    settingsRow: {
      minHeight: 72,
      flexDirection: "row",
      alignItems: "center",
      gap: 11,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
    },
    disabled: { opacity: 0.55 },
    rowIcon: {
      width: 40,
      height: 40,
      borderRadius: 13,
      backgroundColor: colors.greenSoft,
      alignItems: "center",
      justifyContent: "center",
    },
    rowCopy: { flex: 1, minWidth: 0 },
    rowTitle: { color: colors.text, fontSize: 12, fontWeight: "800" },
    rowDescription: { color: colors.muted, fontSize: 9, marginTop: 3 },
    rowTrailing: {
      maxWidth: 104,
      flexDirection: "row",
      alignItems: "center",
      gap: 2,
    },
    rowValue: { color: colors.green, fontSize: 10, fontWeight: "800" },
    searchBox: {
      minHeight: 44,
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginHorizontal: 18,
      marginBottom: 8,
      paddingHorizontal: 12,
      borderWidth: 1,
      borderColor: colors.inputBorder,
      borderRadius: 13,
      backgroundColor: colors.card,
    },
    searchInput: {
      flex: 1,
      color: colors.text,
      fontSize: 12,
      paddingVertical: 8,
    },
    currencyList: { paddingHorizontal: 18, paddingBottom: 16 },
    currencyRow: {
      minHeight: 50,
      flexDirection: "row",
      alignItems: "center",
      gap: 10,
      borderBottomWidth: 1,
      borderBottomColor: colors.line,
      paddingHorizontal: 5,
    },
    selectedRow: { backgroundColor: colors.greenSoft },
    codeBadge: {
      width: 44,
      height: 30,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 9,
      backgroundColor: colors.neutralSurface,
    },
    code: { color: colors.green, fontSize: 10, fontWeight: "800" },
    currencyName: { flex: 1, color: colors.text, fontSize: 11 },
    empty: {
      color: colors.muted,
      fontSize: 12,
      textAlign: "center",
      paddingVertical: 26,
    },
  });
}
