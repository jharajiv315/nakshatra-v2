import type { Metadata, Viewport } from "next";
import { Fraunces, Inter } from "next/font/google";
import LenisProvider from "@/components/LenisProvider";
import "./globals.css";

const fraunces = Fraunces({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-fraunces",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Nakshatra — Astrology That Shows Its Reasoning",
  description:
    "Static research & explainable Vedic astrology prototype tracing every interpretation from Graha and Nakshatra to Bhava, classical rule, verse citation, and honest limits.",
};

export const viewport: Viewport = {
  themeColor: "#060a26",
  colorScheme: "dark light",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${fraunces.variable} ${inter.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-[#060a26] font-sans text-[#f7f4ef] antialiased selection:bg-[#e8c987] selection:text-[#070a24]">
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <LenisProvider>{children}</LenisProvider>
      </body>
    </html>
  );
}
