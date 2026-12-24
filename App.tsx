import { NotoNastaliqUrdu_400Regular } from "@expo-google-fonts/noto-nastaliq-urdu/400Regular";
import { useFonts } from "expo-font";
import { useEffect } from "react";
import { StatusBar } from "expo-status-bar";
import { StockBookApp } from "./src/StockBookApp";

export default function App() {
  const [fontsLoaded, fontError] = useFonts({
    NotoNastaliqUrdu_400Regular,
  });

  useEffect(() => {
    if (fontError) console.error("Could not load the Urdu font.", fontError);
  }, [fontError]);

  if (!fontsLoaded && !fontError) return null;

  return (
    <>
      <StatusBar style="light" />
      <StockBookApp />
    </>
  );
}
