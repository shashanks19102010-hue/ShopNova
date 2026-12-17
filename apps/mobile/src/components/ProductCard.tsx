import React from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import type { Product } from "../lib/catalog";
import { formatPrice } from "../lib/catalog";
export function ProductCard({ product, onPress, onAdd }: { product: Product; onPress: () => void; onAdd: () => void }) {
  const discount = product.compareAtPrice > product.price ? Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  return <View style={styles.card}><Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={`View ${product.title}`}>
    <Image source={{ uri: product.image }} style={styles.image} resizeMode="cover" />
    {discount > 0 ? <View style={styles.discount}><Text style={styles.discountText}>{discount}% OFF</Text></View> : null}
    <Text style={styles.brand}>{product.brand}</Text><Text numberOfLines={2} style={styles.title}>{product.title}</Text>
    <View style={styles.rating}><Text style={styles.ratingText}>★ {product.ratingAverage.toFixed(1)}</Text><Text style={styles.reviews}>({product.reviewCount})</Text></View>
    <View style={styles.priceRow}><Text style={styles.price}>{formatPrice(product.price)}</Text>{product.compareAtPrice > product.price ? <Text style={styles.oldPrice}>{formatPrice(product.compareAtPrice)}</Text> : null}</View>
  </Pressable><Pressable onPress={onAdd} style={styles.addButton} accessibilityRole="button"><Text style={styles.addText}>＋ Add to bag</Text></Pressable></View>;
}
const styles = StyleSheet.create({ card: { width: 190, backgroundColor: "#FFFFFF", borderRadius: 19, padding: 10, marginRight: 12, borderWidth: 1, borderColor: "#EDF1F6" }, image: { width: "100%", height: 136, borderRadius: 13, backgroundColor: "#EEF2F7" }, discount: { position: "absolute", top: 9, left: 8, backgroundColor: "#FFF0E5", paddingHorizontal: 8, paddingVertical: 5, borderRadius: 8 }, discountText: { color: "#D66B20", fontSize: 9, fontWeight: "900" }, brand: { marginTop: 11, color: "#8490A2", fontSize: 9, letterSpacing: 1.2, fontWeight: "800", textTransform: "uppercase" }, title: { marginTop: 4, color: "#15243A", minHeight: 38, fontSize: 13, lineHeight: 18, fontWeight: "800" }, rating: { marginTop: 6, flexDirection: "row", alignItems: "center", gap: 6 }, ratingText: { color: "#0F8A62", fontSize: 10, fontWeight: "800" }, reviews: { color: "#9AA4B2", fontSize: 10 }, priceRow: { flexDirection: "row", alignItems: "center", gap: 7, marginTop: 7 }, price: { color: "#15243A", fontSize: 15, fontWeight: "900" }, oldPrice: { color: "#9AA4B2", fontSize: 10, textDecorationLine: "line-through" }, addButton: { marginTop: 11, height: 36, borderRadius: 10, backgroundColor: "#EEF3FF", alignItems: "center", justifyContent: "center" }, addText: { color: "#2457D6", fontWeight: "800", fontSize: 11 } });
