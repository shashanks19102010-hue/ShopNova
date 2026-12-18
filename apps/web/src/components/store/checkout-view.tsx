"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ShieldCheck, Truck } from "lucide-react";
import { toast } from "sonner";
import { apiFetch } from "@/lib/api";
import { formatPrice } from "@/lib/catalog";
import { useAuthStore } from "@/store/auth-store";
import { useCartStore } from "@/store/cart-store";
import { Button } from "@/components/ui/button";

type Address = { id: string; fullName: string; phone: string; line1: string; city: string; state: string; postalCode: string; isDefault: boolean };

export function CheckoutView() {
  const router = useRouter();
  const user = useAuthStore((state) => state.user);
  const items = useCartStore((state) => state.items);
  const clear = useCartStore((state) => state.clear);
  const subtotal = useCartStore((state) => state.subtotal());
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [addressId, setAddressId] = useState("");
  const [draft, setDraft] = useState({ fullName: user?.name || "", phone: "", line1: "", city: "", state: "", postalCode: "" });
  const [paymentMethod, setPaymentMethod] = useState<"COD" | "RAZORPAY" | "STRIPE">("COD");
  const [couponCode, setCouponCode] = useState("");
  const [discount, setDiscount] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) apiFetch<Address[]>("/account/addresses").then((rows) => {
      setAddresses(rows);
      setAddressId(rows.find((row) => row.isDefault)?.id || rows[0]?.id || "");
    }).catch((error) => toast.error(error.message));
  }, [user]);

  async function applyCoupon() {
    try {
      const result = await apiFetch<{ discount: number }>("/coupons/validate", { method: "POST", body: JSON.stringify({ code: couponCode, subtotal }) });
      setDiscount(result.discount);
      toast.success("Coupon applied");
    } catch (error) {
      setDiscount(0);
      toast.error(error instanceof Error ? error.message : "Invalid coupon");
    }
  }

  async function placeOrder(event: React.FormEvent) {
    event.preventDefault();
    if (!user) return router.push("/login");
    if (!items.length) return toast.error("Your bag is empty");
    setSubmitting(true);
    try {
      let selected = addressId;
      if (!selected) {
        const result = await apiFetch<Address>("/account/addresses", { method: "POST", body: JSON.stringify({ ...draft, label: "Home", country: "India", isDefault: addresses.length === 0 }) });
        selected = result.id;
      }
      const key = crypto.randomUUID();
      const order = await apiFetch<{ id: string }>("/orders", {
        method: "POST",
        headers: { "Idempotency-Key": key },
        body: JSON.stringify({ addressId: selected, couponCode: couponCode || undefined, paymentMethod })
      });
      clear();
      if (paymentMethod !== "COD") {
        const intent = await apiFetch<{ provider: string; checkoutUrl?: string; keyId?: string; providerOrderId?: string; amount?: number; currency?: string }>("/payments/" + order.id + "/intent", { method: "POST" });
        if (intent.provider === "STRIPE" && intent.checkoutUrl) { window.location.assign(intent.checkoutUrl); return; }
        if (intent.provider === "RAZORPAY" && intent.keyId && intent.providerOrderId) toast.info("Razorpay order created. Continue from the order page.");
      }
      router.push("/orders/" + order.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Checkout could not be completed");
    } finally {
      setSubmitting(false);
    }
  }

  if (!user) {
    return (
      <div className="container-shell py-20 text-center">
        <p className="eyebrow">Your order</p>
        <h1 className="font-editorial mt-3 text-3xl font-normal text-[#14243D]">Sign in to continue.</h1>
        <p className="mt-3 text-sm text-[#607089]">Sign in to add a delivery address and place your order.</p>
        <Link href="/login" className="mt-7 inline-flex h-11 items-center gap-3 bg-[#1557C0] px-5 text-[10px] font-bold uppercase tracking-[.14em] text-white">Sign in to continue <ArrowUpRight size={14} /></Link>
      </div>
    );
  }

  return (
    <div className="container-shell py-8 sm:py-12">
      <Link href="/cart" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[.12em] text-[#607089] hover:text-[#1557C0]"><ArrowLeft size={13} /> Back to your bag</Link>
      <div className="mb-8 mt-5 border-b border-[#DCE4F0] pb-6">
        <p className="eyebrow">Almost yours</p>
        <h1 className="font-editorial mt-3 text-3xl font-normal tracking-tight text-[#14243D] sm:text-4xl">Checkout.</h1>
      </div>

      <form onSubmit={placeOrder} className="grid gap-9 lg:grid-cols-[1fr_350px] lg:gap-16">
        <div className="space-y-8">
          <section className="border-t border-[#DCE4F0] pt-5">
            <div className="flex items-baseline justify-between gap-3"><h2 className="font-editorial text-2xl font-normal text-[#14243D]">01. Delivery address</h2><span className="text-[9px] uppercase tracking-[.15em] text-[#9AA8BD]">Where should we send it?</span></div>
            {addresses.length > 0 && (
              <div className="mt-5 space-y-2">
                {addresses.map((address) => (
                  <label key={address.id} className={"flex cursor-pointer gap-3 border p-4 transition " + (addressId === address.id ? "border-[#628CCC] bg-[#f0f1ea]" : "border-[#E4EAF3] bg-transparent")}>
                    <input type="radio" name="address" checked={addressId === address.id} onChange={() => setAddressId(address.id)} className="mt-1 accent-brand-600" />
                    <span className="text-xs leading-6 text-[#607089]"><b className="text-[#34382f]">{address.fullName}</b><span className="mt-1 block">{address.line1}, {address.city}, {address.state} - {address.postalCode}<br />{address.phone}</span></span>
                  </label>
                ))}
              </div>
            )}
            {(!addresses.length || !addressId) && (
              <div className="mt-5 grid gap-x-4 gap-y-4 sm:grid-cols-2">
                {([["fullName", "Full name"], ["phone", "Phone"], ["line1", "Address line"], ["city", "City"], ["state", "State"], ["postalCode", "PIN / ZIP"]] as const).map(([key, label]) => (
                  <label key={key} className="text-[10px] font-semibold uppercase tracking-[.12em] text-[#607089]">{label}<input required value={draft[key]} onChange={(event) => setDraft((value) => ({ ...value, [key]: event.target.value }))} className="form-input mt-2" /></label>
                ))}
              </div>
            )}
          </section>

          <section className="border-t border-[#DCE4F0] pt-5">
            <div className="flex items-baseline justify-between gap-3"><h2 className="font-editorial text-2xl font-normal text-[#14243D]">02. Payment method</h2><span className="text-[9px] uppercase tracking-[.15em] text-[#9AA8BD]">Choose how to pay</span></div>
            <div className="mt-5 space-y-2">
              {[{ value: "COD", title: "Cash on delivery", note: "Pay when your order arrives" }, { value: "RAZORPAY", title: "Razorpay", note: "UPI and cards, when enabled" }, { value: "STRIPE", title: "Card / online payment", note: "Secure online checkout" }].map((method) => (
                <label key={method.value} className={"flex cursor-pointer items-start gap-3 border p-4 transition " + (paymentMethod === method.value ? "border-[#628CCC] bg-[#f0f1ea]" : "border-[#E4EAF3]")}>
                  <input type="radio" checked={paymentMethod === method.value} onChange={() => setPaymentMethod(method.value as typeof paymentMethod)} className="mt-1 accent-brand-600" />
                  <span><span className="block text-xs font-semibold text-[#34382f]">{method.title}</span><span className="mt-1 block text-[10px] text-[#8391A7]">{method.note}</span></span>
                </label>
              ))}
            </div>
          </section>
        </div>

        <aside className="h-fit bg-[#EFF4FB] p-5 sm:p-6 lg:sticky lg:top-36">
          <p className="eyebrow">Your selection</p>
          <h2 className="font-editorial mt-2 text-2xl font-normal text-[#14243D]">Order summary</h2>
          <div className="mt-5 max-h-56 space-y-3 overflow-y-auto">
            {items.map((item) => <div key={item.product.id} className="flex justify-between gap-3 text-xs"><span className="leading-5 text-[#607089]">{item.product.title} <span className="text-[#9AA8BD]">× {item.quantity}</span></span><b className="shrink-0 font-semibold text-[#34382f]">{formatPrice(item.product.price * item.quantity)}</b></div>)}
          </div>
          <div className="mt-5 flex gap-2 border-t border-[#DCE4F0] pt-4">
            <input value={couponCode} onChange={(event) => setCouponCode(event.target.value.toUpperCase())} placeholder="Coupon code" className="form-input h-10 flex-1 bg-[#F7F9FD] uppercase" />
            <Button type="button" variant="outline" onClick={applyCoupon} className="h-10 rounded-xl border-[#b8b7ad] bg-transparent px-3 text-[9px] uppercase tracking-wider">Apply</Button>
          </div>
          <div className="mt-5 space-y-3 border-t border-[#DCE4F0] pt-4 text-xs">
            <div className="flex justify-between text-[#607089]"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
            {discount > 0 && <div className="flex justify-between text-[#1557C0]"><span>Discount</span><span>-{formatPrice(discount)}</span></div>}
            <div className="flex justify-between text-[#607089]"><span>Delivery</span><span>{subtotal - discount >= 999 ? "Complimentary" : formatPrice(49)}</span></div>
            <div className="flex justify-between border-t border-[#DCE4F0] pt-4 text-sm font-semibold text-[#14243D]"><span>Total</span><span>{formatPrice(subtotal - discount + (subtotal - discount >= 999 ? 0 : 49))}</span></div>
          </div>
          <Button type="submit" className="mt-6 h-12 w-full rounded-xl text-[10px] font-bold uppercase tracking-[.15em]" disabled={submitting}>{submitting ? "Placing order…" : "Place order"} <ArrowUpRight size={15} /></Button>
          <div className="mt-5 space-y-2 border-t border-[#DCE4F0] pt-4 text-[10px] text-[#607089]">
            <p className="flex items-center gap-2"><ShieldCheck size={13} className="text-[#1557C0]" /> Secure checkout</p>
            <p className="flex items-center gap-2"><Truck size={13} className="text-[#1557C0]" /> Delivery updates after dispatch</p>
          </div>
        </aside>
      </form>
    </div>
  );
}
