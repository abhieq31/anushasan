import { Link, useRouter } from "expo-router";
import { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import { PageShell } from "../components/PageShell";
import { FONT_FAMILIES, useTheme } from "../lib/theme";

export default function SandeshRedirectScreen() {
  const palette = useTheme();
  const router = useRouter();

  useEffect(() => {
    router.replace("/gitask");
  }, [router]);

  return (
    <PageShell activeTab="gitask">
      <View style={styles.wrap}>
        <Text style={[styles.title, { color: palette.ink }]}>Opening GitAsk…</Text>
        <Link href="/gitask" accessibilityRole="link" style={styles.link}>
          <Text style={[styles.linkText, { color: palette.accent }]}>Open GitAsk →</Text>
        </Link>
      </View>
    </PageShell>
  );
}

const styles = StyleSheet.create({
  wrap: {
    paddingVertical: 48,
    alignItems: "center",
    gap: 12,
  },
  title: {
    fontFamily: FONT_FAMILIES.serif,
    fontSize: 22,
  },
  link: {
    minHeight: 44,
    paddingHorizontal: 16,
    paddingVertical: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  linkText: {
    fontFamily: FONT_FAMILIES.mono,
    fontSize: 14,
  },
});
