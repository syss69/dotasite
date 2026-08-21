import type { Metadata, Viewport } from "next";
import { Nunito, Unbounded } from "next/font/google";
import { CurrencyProvider } from "@/components/currency-provider";
import { Footer } from "@/components/footer";
import { Header } from "@/components/header";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin", "cyrillic"],
  weight: ["400", "600", "700", "800"],
});

const unbounded = Unbounded({
  variable: "--font-unbounded",
  subsets: ["latin", "cyrillic"],
  weight: ["700", "800", "900"],
});

export const metadata: Metadata = {
  title: "Dota Drop4ik — сокровища Dota 2",
  description: "Открывай сокровища Dota 2 на Dota Drop4ik",
};

export const viewport: Viewport = {
  themeColor: "#100F12",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className={`${nunito.variable} ${unbounded.variable} h-full`}>
      <body className="min-h-full flex flex-col font-sans antialiased">
        <CurrencyProvider>
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </CurrencyProvider>
      </body>
    </html>
  );
}

