import type { Metadata } from "next";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { Providers } from "@/components/providers";
import "./globals.css";
export const metadata: Metadata = {
  title: { default: "SuperNova — Good finds. Better everyday.", template: "%s | SuperNova" },
  description: "Thoughtful everyday picks, essentials and little upgrades. Discover the SuperNova collection.",
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  openGraph: { title: "SuperNova — Good finds. Better everyday.", description: "A considered collection of everyday essentials.", type: "website", siteName: "SuperNova" },
  robots: { index: true, follow: true },
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en" suppressHydrationWarning><body className="min-h-screen antialiased"><Providers><Header/><main className="min-h-[55vh]">{children}</main><Footer/></Providers></body></html>;
}
