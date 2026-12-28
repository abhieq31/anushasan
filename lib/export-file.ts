import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";

export async function downloadJsonFile(filename: string, content: string): Promise<void> {
  const file = new File(Paths.cache, filename);
  await file.write(content);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: "application/json" });
  }
}
