import { File } from "expo-file-system";

export async function readPickedFile(uri: string) {
  return new File(uri).text();
}
