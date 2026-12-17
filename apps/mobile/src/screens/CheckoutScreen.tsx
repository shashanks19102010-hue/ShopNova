import React, { useState } from "react";
import { Alert, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Screen } from "../components/Screen";
import { PrimaryButton } from "../components/PrimaryButton";
import { apiFetch } from "../services/api";
import { useAuthStore } from "../store/auth-store";
import { useCartStore } from "../store/cart-store";
import { formatPrice } from "../lib/catalog";
export function CheckoutScreen() {
  const navigation = useNavigation(); const user = useAuthStore((s) => s.user); const lines = useCartStore((s) => s.items); const subtotal = useCartStore((s) => s.subtotal()); const clear = useCartStore((s) => s.clear);
  const [name, setName] = useState(user?.name ?? ""); const [phone, setPhone] = useState(""); const [line1, setLine1] = useState(""); const [city, setCity] = useState(""); const [state, setState] = useState(""); const [postalCode, setPostalCode] = useState(""); const [loading, setLoading] = useState(false);
  const field = (label: string, value: string, set: (v: string) => void, keyboardType: "default" | "phone-pad" | "number-pad" = "default") => <View style={{ marginTop: 12 }}><Text style={styles.label}>{label}</Text><TextInput value={value} onChangeText={set} keyboardType={keyboardType} placeholder={label} placeholderTextColor="#A0AABA" style={styles.input}/></View>;
  const placeOrder = async () => {
    if (!lines.length) return Alert.alert("Your bag is empty");
    if (!user) return navigation.navigate("SignIn" as never);
    if (name.trim().length < 2 || phone.replace(/\D/g, "").length < 10 || line1.trim().length < 4 || city.trim().length < 2 || state.trim().length < 2 || postalCode.trim().length < 4) return Alert.alert("Complete your delivery details", "Please check each required field.");
    setLoading(true);
    try {
      await apiFetch("/cart", { method: "DELETE" });
      for (const item of lines) await apiFetch("/cart/items", { method: "POST", body: JSON.stringify({ productId: item.product.id, quantity: item.quantity }) });
      const address = await apiFetch<{ id: string }>("/account/addresses", { method: "POST", body: JSON.stringify({ label: "Home", fullName: name.trim(), phone, line1: line1.trim(), city: city.trim(), state: state.trim(), postalCode: postalCode.trim(), country: "India", isDefault: true }) });
      const idempotencyKey = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
      const order = await apiFetch<{ id: string; orderNumber: string }>("/orders", { method: "POST", headers: { "Idempotency-Key": idempotencyKey }, body: JSON.stringify({ addressId: address.id, paymentMethod: "COD" }) });
      clear(); Alert.alert("Order placed", `Your order ${order.orderNumber} is confirmed.`, [{ text: "View orders", onPress: () => navigation.navigate("Tabs" as never, { screen: "Orders" } as never) }]);
    } catch (error) { Alert.alert("Could not place order", error instanceof Error ? error.message : "Please try again."); } finally { setLoading(false); }
  };
  return <Screen><Text style={styles.kicker}>ALMOST THERE</Text><Text style={styles.title}>Delivery details</Text><View style={styles.card}>{field("Full name", name, setName)}{field("Phone number", phone, setPhone, "phone-pad")}{field("Street address", line1, setLine1)}{field("City", city, setCity)}{field("State", state, setState)}{field("PIN code", postalCode, setPostalCode, "number-pad")}</View><View style={styles.summary}><Text style={styles.summaryTitle}>Payment & total</Text><View style={styles.summaryRow}><Text style={styles.summaryMuted}>Payment method</Text><Text style={styles.cash}>Cash on delivery</Text></View><View style={styles.summaryRow}><Text style={styles.summaryMuted}>Items subtotal</Text><Text style={styles.price}>{formatPrice(subtotal)}</Text></View><Text style={styles.note}>This mobile checkout currently supports cash on delivery. Use the web checkout for Razorpay or Stripe payments.</Text></View><PrimaryButton title="Place order · Cash on delivery" loading={loading} disabled={!lines.length} onPress={placeOrder}/></Screen>;
}
const styles = StyleSheet.create({ kicker: { color: "#8793A3", fontSize: 9, fontWeight: "900", letterSpacing: 1.6 }, title: { color: "#172740", fontSize: 26, fontWeight: "900", marginTop: 6, marginBottom: 18 }, card: { padding: 16, backgroundColor: "white", borderWidth: 1, borderColor: "#E7ECF3", borderRadius: 17 }, label: { color: "#61718A", fontSize: 10, fontWeight: "800", marginBottom: 5 }, input: { height: 45, borderRadius: 11, backgroundColor: "#F8FAFC", borderWidth: 1, borderColor: "#E9EEF4", paddingHorizontal: 12, color: "#1D2E48", fontSize: 13 }, summary: { marginTop: 16, marginBottom: 17, padding: 16, backgroundColor: "white", borderWidth: 1, borderColor: "#E7ECF3", borderRadius: 17 }, summaryTitle: { color: "#172740", fontSize: 15, fontWeight: "900", marginBottom: 7 }, summaryRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 6 }, summaryMuted: { color: "#8B97A7", fontSize: 11 }, cash: { color: "#2457D6", fontSize: 11, fontWeight: "900" }, price: { color: "#172740", fontSize: 12, fontWeight: "900" }, note: { color: "#98A3B1", fontSize: 10, lineHeight: 15, marginTop: 7 } });
