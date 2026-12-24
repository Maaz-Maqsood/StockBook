import { Platform } from "react-native";

export async function saveFile(
  filename: string,
  content: string,
  mimeType: string,
) {
  if (Platform.OS === "web") {
    const { saveFile: saveForWeb } = await import("./saveFile.web");
    await saveForWeb(filename, content, mimeType);
    return;
  }

  const { saveFile: saveForDevice } = await import("./saveFile.native");
  await saveForDevice(filename, content, mimeType);
}
