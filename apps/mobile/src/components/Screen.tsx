import React from "react";
import { ScrollView, StyleSheet, View, type ScrollViewProps, type ViewProps } from "react-native";
export function Screen({ children, scroll = true, contentContainerStyle, ...props }: { children: React.ReactNode; scroll?: boolean; contentContainerStyle?: ScrollViewProps["contentContainerStyle"] } & ViewProps) {
  if (scroll) return <ScrollView style={styles.screen} contentContainerStyle={[styles.content, contentContainerStyle]} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>{children}</ScrollView>;
  return <View style={[styles.screen, styles.content, props.style]}>{children}</View>;
}
const styles = StyleSheet.create({ screen: { flex: 1, backgroundColor: "#F7F9FC" }, content: { padding: 20, paddingBottom: 36 } });
