export type ThemeMode = "light" | "dark";

export type ThemeColors = {
  ink: string;
  forest: string;
  forestDeep: string;
  green: string;
  greenBright: string;
  mint: string;
  paper: string;
  card: string;
  gold: string;
  text: string;
  muted: string;
  line: string;
  red: string;
  redSoft: string;
  greenSoft: string;
  background: string;
  white: string;
  headerMuted: string;
  forestMuted: string;
  forestText: string;
  neutralSurface: string;
  neutralText: string;
  neutralBorder: string;
  inputBorder: string;
  successBorder: string;
  redSurface: string;
  redIconSurface: string;
  redMuted: string;
  redBorder: string;
  placeholder: string;
  shadow: string;
  forestShadow: string;
};

export const lightColors: ThemeColors = {
  ink: "#172A23",
  forest: "#12382D",
  forestDeep: "#0D2A22",
  green: "#267A57",
  greenBright: "#65C996",
  mint: "#DDF3E7",
  paper: "#F7F7F1",
  card: "#FFFFFF",
  gold: "#E5BC6C",
  text: "#1E3029",
  muted: "#7A8981",
  line: "#E3E8E0",
  red: "#B85045",
  redSoft: "#F8E8E4",
  greenSoft: "#E8F4EC",
  background: "#E8EDE7",
  white: "#FFFFFF",
  headerMuted: "rgba(255,255,255,0.62)",
  forestMuted: "#AFC7B8",
  forestText: "#BCD4C6",
  neutralSurface: "#E9ECE4",
  neutralText: "#718078",
  neutralBorder: "#EED8D0",
  inputBorder: "#E1E5DC",
  successBorder: "#BFD9C8",
  redSurface: "#F9EAE5",
  redIconSurface: "#F3DCD6",
  redMuted: "#9E6C62",
  redBorder: "#F1D7D1",
  placeholder: "#A6AFA9",
  shadow: "#18382B",
  forestShadow: "#19372A",
};

export const darkColors: ThemeColors = {
  ink: "#F0F6F1",
  forest: "#10291F",
  forestDeep: "#0A1B15",
  green: "#70C398",
  greenBright: "#74D4A3",
  mint: "#1C392B",
  paper: "#111A16",
  card: "#1B2821",
  gold: "#E5BC6C",
  text: "#E4EDE6",
  muted: "#A2B0A7",
  line: "#304037",
  red: "#F18B7D",
  redSoft: "#432923",
  greenSoft: "#20392B",
  background: "#0D1511",
  white: "#FFFFFF",
  headerMuted: "rgba(234,244,237,0.68)",
  forestMuted: "#A9C6B4",
  forestText: "#BBD3C4",
  neutralSurface: "#26332B",
  neutralText: "#BBC8BF",
  neutralBorder: "#543A34",
  inputBorder: "#39473F",
  successBorder: "#365643",
  redSurface: "#3A2723",
  redIconSurface: "#4A2D27",
  redMuted: "#D6A096",
  redBorder: "#583630",
  placeholder: "#829188",
  shadow: "#000000",
  forestShadow: "#000000",
};

export const colors = lightColors;
