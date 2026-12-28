import { Share } from "react-native";
import type { GitaVerse } from "./types";

export interface ShareVerseCardInput {
  verse: GitaVerse;
  eyebrow: string;
  dark?: boolean;
}

export async function shareVerseCard(input: ShareVerseCardInput): Promise<string> {
  const message = `${input.eyebrow}\n\n${input.verse.sanskrit}\n\n${input.verse.translation_en}\n\n— Bhagavad Gita ${input.verse.id} (Anushasan)`;
  await Share.share({ message });
  return "Shared verse text.";
}
