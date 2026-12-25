export async function readPickedFile(uri: string, file?: Blob) {
  if (file) return file.text();

  const response = await fetch(uri);
  if (!response.ok) {
    throw new Error("The selected file could not be read by the browser.");
  }
  return response.text();
}
