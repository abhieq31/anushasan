import { Share } from "react-native";
import type { GitaVerse } from "./types";

export interface ShareVerseCardInput {
  verse: GitaVerse;
  eyebrow: string;
  dark?: boolean;
}

export async function shareVerseCard(input: ShareVerseCardInput): Promise<string> {
  const message = `${input.verse.speaker} said:\n\n"${input.verse.translation_en}"\n\n— Bhagavad Gita ${input.verse.chapter}.${input.verse.verse} (${input.eyebrow})`;
  await Share.share({ message });
  return "Shared verse text.";
}
