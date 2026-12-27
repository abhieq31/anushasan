import { Text, View, StyleSheet } from "react-native";
import copy from "../data/copy.json";

export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{copy.appTitle}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F2EA",
    alignItems: "center",
    justifyContent: "center",
  },
  title: {
    color: "#1B1B18",
    fontSize: 24,
  },
});
