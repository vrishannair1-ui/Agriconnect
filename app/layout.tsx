import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { RoleProvider } from "@/components/role-context";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "AgriConnect | Direct Farm-to-Buyer Grain Marketplace & Escrow",
  description:
    "Direct-to-buyer agricultural marketplace connecting Farmers and FPOs to bulk buyers with real-time Agmarknet Mandi benchmarking and milestone escrow protection.",
  icons: {
    icon: "/agriconnect-brand-logo.png",
    shortcut: "/agriconnect-brand-logo.png",
    apple: "/agriconnect-brand-logo.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-[#F8FAF8] text-slate-900 selection:bg-[#5DAE2C]/30 selection:text-[#0F4A29]">
        <RoleProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </RoleProvider>
      </body>
    </html>
  );
}
