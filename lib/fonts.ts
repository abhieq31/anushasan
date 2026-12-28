import { IBMPlexMono_400Regular } from "@expo-google-fonts/ibm-plex-mono/400Regular";
import { Newsreader_400Regular } from "@expo-google-fonts/newsreader/400Regular";
import { Newsreader_400Regular_Italic } from "@expo-google-fonts/newsreader/400Regular_Italic";
import { NotoSerifDevanagari_400Regular } from "@expo-google-fonts/noto-serif-devanagari/400Regular";
import { FontDisplay, useFonts } from "expo-font";

export function useAppFonts(): boolean {
  const [loaded] = useFonts({
    NotoSerifDevanagari_400Regular: {
      uri: NotoSerifDevanagari_400Regular,
      display: FontDisplay.SWAP,
    },
    Newsreader_400Regular: {
      uri: Newsreader_400Regular,
      display: FontDisplay.SWAP,
    },
    Newsreader_400Regular_Italic: {
      uri: Newsreader_400Regular_Italic,
      display: FontDisplay.SWAP,
    },
    IBMPlexMono_400Regular: {
      uri: IBMPlexMono_400Regular,
      display: FontDisplay.SWAP,
    },
  });
  return loaded;
}
