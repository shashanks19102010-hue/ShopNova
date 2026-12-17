import React, { useEffect, useMemo, useState } from "react";
import { FlatList, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Screen } from "../components/Screen";
import { ProductCard } from "../components/ProductCard";
import { apiFetch } from "../services/api";
import { fallbackProducts, normaliseProduct, type Product } from "../lib/catalog";
import { useCartStore } from "../store/cart-store";
import type { RootStackParamList } from "../navigation/types";
type Navigation = NativeStackNavigationProp<RootStackParamList>;
export function ExploreScreen() {
  const navigation = useNavigation<Navigation>(); const add = useCartStore((state) => state.add);
  const [items, setItems] = useState<Product[]>(fallbackProducts); const [query, setQuery] = useState("");
  useEffect(() => { let active = true; apiFetch<{ items: Array<Record<string, unknown>> }>("/products?page=1&limit=48", { auth: false }).then((r) => { if (active && r.items.length) setItems(r.items.map(normaliseProduct)); }).catch(() => undefined); return () => { active = false; }; }, []);
  const filtered = useMemo(() => items.filter((p) => `${p.title} ${p.brand} ${p.category}`.toLowerCase().includes(query.toLowerCase().trim())), [items, query]);
  return <Screen contentContainerStyle={{ paddingTop: 14 }}><Text style={styles.kicker}>THE COLLECTION</Text><Text style={styles.title}>Find something{"\n"}you’ll love.</Text><TextInput value={query} onChangeText={setQuery} placeholder="Search by product or brand" placeholderTextColor="#9BA7B7" style={styles.search}/><View style={styles.count}><Text style={styles.countText}>{filtered.length} products</Text><Text style={styles.sortText}>Curated for everyday</Text></View><FlatList data={filtered} numColumns={2} scrollEnabled={false} keyExtractor={(item) => item.id} columnWrapperStyle={{ gap: 11 }} contentContainerStyle={{ gap: 11 }} renderItem={({ item }) => <View style={{ flex: 1 }}><ProductCard product={item} onPress={() => navigation.navigate("Product", { product: item })} onAdd={() => add(item)} /></View>}/></Screen>;
}
const styles = StyleSheet.create({ kicker: { color: "#8491A4", fontSize: 9, fontWeight: "900", letterSpacing: 1.7 }, title: { color: "#15243A", fontSize: 30, lineHeight: 34, fontWeight: "900", letterSpacing: -1, marginTop: 8, marginBottom: 17 }, search: { height: 50, borderWidth: 1, borderColor: "#E5EBF3", backgroundColor: "white", borderRadius: 14, paddingHorizontal: 15, color: "#15243A", fontSize: 13 }, count: { flexDirection: "row", justifyContent: "space-between", marginVertical: 16 }, countText: { color: "#253751", fontWeight: "900", fontSize: 13 }, sortText: { color: "#94A0B0", fontSize: 11 } });
