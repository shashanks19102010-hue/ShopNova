import React from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, ViewStyle } from "react-native";
export function PrimaryButton({ title, onPress, loading = false, disabled = false, style }: { title: string; onPress: () => void; loading?: boolean; disabled?: boolean; style?: ViewStyle }) {
  return <Pressable accessibilityRole="button" disabled={disabled || loading} onPress={onPress} style={({ pressed }) => [styles.button, (disabled || loading) && styles.disabled, pressed && !disabled && styles.pressed, style]}>{loading ? <ActivityIndicator color="#FFFFFF"/> : <Text style={styles.text}>{title}</Text>}</Pressable>;
}
const styles = StyleSheet.create({ button: { minHeight: 50, borderRadius: 15, backgroundColor: "#2457D6", alignItems: "center", justifyContent: "center", paddingHorizontal: 18 }, disabled: { opacity: 0.58 }, pressed: { transform: [{ scale: 0.985 }], backgroundColor: "#1D47B2" }, text: { color: "#FFFFFF", fontSize: 15, fontWeight: "800", letterSpacing: 0.1 } });
