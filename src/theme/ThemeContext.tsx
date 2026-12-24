import { createContext, useContext, useMemo } from "react";
import type { PropsWithChildren } from "react";
import { darkColors, lightColors } from "./colors";
import type { ThemeColors, ThemeMode } from "./colors";

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
};

const ThemeContext = createContext<ThemeContextValue>({
  mode: "light",
  colors: lightColors,
});

export function ThemeProvider({
  mode,
  children,
}: PropsWithChildren<{ mode: ThemeMode }>) {
  const colors = useMemo(() => (mode === "dark" ? darkColors : lightColors), [mode]);
  const value = useMemo(() => ({ mode, colors }), [mode, colors]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}

export function useThemeStyles<T>(createStyles: (colors: ThemeColors) => T) {
  const { colors } = useTheme();
  return useMemo(() => createStyles(colors), [colors, createStyles]);
}
