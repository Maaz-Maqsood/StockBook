import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

export async function saveFile(
  filename: string,
  content: string,
  mimeType: string,
) {
  const file = new File(Paths.cache, filename);
  file.create({ overwrite: true });
  await file.write(content);

  if (!(await Sharing.isAvailableAsync())) {
    throw new Error("File sharing is not available on this device.");
  }

  await Sharing.shareAsync(file.uri, {
    dialogTitle: filename,
    mimeType,
  });
}
