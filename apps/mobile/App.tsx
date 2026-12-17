import "react-native-gesture-handler";
import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { RootNavigator } from "./src/navigation/RootNavigator";
const queryClient = new QueryClient({ defaultOptions: { queries: { staleTime: 30_000, retry: 1, refetchOnWindowFocus: false } } });
const theme = { ...DefaultTheme, colors: { ...DefaultTheme.colors, background: "#F7F9FC", card: "#FFFFFF", text: "#15243A", primary: "#2457D6", border: "#E9EEF5" } };
export default function App() {
  return <SafeAreaProvider><QueryClientProvider client={queryClient}><NavigationContainer theme={theme}><StatusBar style="dark" /><RootNavigator /></NavigationContainer></QueryClientProvider></SafeAreaProvider>;
}
