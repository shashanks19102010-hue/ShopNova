import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/providers";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "Shop Nova — Good finds. Better everyday.", template: "%s | Shop Nova" },
  description: "Thoughtful everyday picks, essentials and little upgrades. Discover the Shop Nova collection.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "https://shop-nova.vercel.app")),
  openGraph: { title: "SuperNova — Good finds. Better everyday.", description: "A considered collection of everyday essentials.", type: "website", siteName: "Shop Nova" },
  icons: { icon: "/brand/shop-nova-logo.svg", shortcut: "/brand/shop-nova-logo.svg" },
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className="min-h-screen antialiased"><Providers><Header/><main className="min-h-[55vh]">{children}</main><Footer/></Providers></body></html>;
}
