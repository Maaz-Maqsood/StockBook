import { Platform } from "react-native";

export async function readPickedFile(uri: string, webFile?: Blob) {
  if (Platform.OS === "web") {
    const { readPickedFile: readForWeb } = await import("./readPickedFile.web");
    return readForWeb(uri, webFile);
  }

  const { readPickedFile: readForDevice } = await import(
    "./readPickedFile.native"
  );
  return readForDevice(uri);
}
