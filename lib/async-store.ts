import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";
import type { KeyValueStore } from "./storage.ts";

function isNodeSsrWeb(): boolean {
  return Platform.OS === "web" && typeof window === "undefined";
}

export const deviceKeyValueStore: KeyValueStore = {
  async getItem(key: string): Promise<string | null> {
    if (isNodeSsrWeb()) return null;
    return AsyncStorage.getItem(key);
  },
  async setItem(key: string, value: string): Promise<void> {
    if (isNodeSsrWeb()) return;
    await AsyncStorage.setItem(key, value);
  },
  async removeItem(key: string): Promise<void> {
    if (isNodeSsrWeb()) return;
    await AsyncStorage.removeItem(key);
  },
};
