import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { useNavigation, useRoute, type RouteProp } from "@react-navigation/native";
import { Screen } from "../components/Screen";
import { PrimaryButton } from "../components/PrimaryButton";
import { apiFetch } from "../services/api";
import { useAuthStore } from "../store/auth-store";
import type { RootStackParamList } from "../navigation/types";
export function AuthScreen() {
  const route = useRoute<RouteProp<RootStackParamList, "SignIn" | "SignUp">>(); const isSignup = route.name === "SignUp"; const navigation = useNavigation(); const setSession = useAuthStore((s) => s.setSession);
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [password, setPassword] = useState(""); const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!email.trim() || !password) return Alert.alert("Missing details", "Enter your email and password.");
    if (isSignup && name.trim().length < 2) return Alert.alert("Enter your name", "Your name must contain at least two characters.");
    setLoading(true);
    try {
      const data = await apiFetch<{ accessToken: string; refreshToken: string; user: { id: string; name: string; email: string; role: "USER" | "ADMIN" | "SELLER" } }>(`/auth/${isSignup ? "register" : "login"}`, { method: "POST", auth: false, body: JSON.stringify(isSignup ? { name: name.trim(), email: email.trim(), password } : { email: email.trim(), password }) });
      if (!data.refreshToken) throw new Error("Session could not be stored securely. Please try again.");
      setSession(data); navigation.reset({ index: 0, routes: [{ name: "Tabs" as never }] });
    } catch (error) { Alert.alert(isSignup ? "Could not create account" : "Sign in failed", error instanceof Error ? error.message : "Please try again."); } finally { setLoading(false); }
  };
  return <Screen><Text style={styles.logo}>✦ SUPERNOVA</Text><Text style={styles.title}>{isSignup ? "Create your account." : "Welcome back."}</Text><Text style={styles.sub}>{isSignup ? "A brighter way to shop starts here." : "Sign in to pick up where you left off."}</Text><View style={styles.form}>{isSignup ? <><Text style={styles.label}>Full name</Text><TextInput value={name} onChangeText={setName} autoCapitalize="words" placeholder="Your name" style={styles.input}/></> : null}<Text style={styles.label}>Email address</Text><TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoCorrect={false} placeholder="you@example.com" style={styles.input}/><Text style={[styles.label, { marginTop: 13 }]}>Password</Text><TextInput value={password} onChangeText={setPassword} secureTextEntry placeholder="At least 10 characters" style={styles.input}/><PrimaryButton title={isSignup ? "Create account" : "Sign in securely"} loading={loading} onPress={submit} style={{ marginTop: 20 }}/></View><Pressable onPress={() => navigation.navigate(isSignup ? "SignIn" as never : "SignUp" as never)}><Text style={styles.switch}>{isSignup ? "Already have an account? Sign in" : "New to SuperNova? Create an account"}</Text></Pressable><Text style={styles.terms}>By continuing, you agree to our terms and privacy policy.</Text></Screen>;
}
const styles = StyleSheet.create({ logo: { color: "#2457D6", fontWeight: "900", fontSize: 12, letterSpacing: 2, marginTop: 25 }, title: { color: "#172740", fontWeight: "900", fontSize: 29, letterSpacing: -1, marginTop: 30 }, sub: { color: "#8B98A8", fontSize: 12, marginTop: 8 }, form: { backgroundColor: "white", padding: 17, borderRadius: 18, marginTop: 26, borderWidth: 1, borderColor: "#E9EEF4" }, label: { color: "#60718A", fontWeight: "800", fontSize: 10, marginBottom: 6 }, input: { height: 48, borderWidth: 1, borderColor: "#E8EDF4", borderRadius: 12, paddingHorizontal: 13, backgroundColor: "#FAFBFD", color: "#20334E", fontSize: 13 }, switch: { color: "#2457D6", fontWeight: "900", fontSize: 12, textAlign: "center", marginTop: 20 }, terms: { color: "#A0AAB7", fontSize: 9, textAlign: "center", lineHeight: 14, marginTop: 25 } });
