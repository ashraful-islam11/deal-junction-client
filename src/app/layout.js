import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Providers } from "@/components/providers";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { AIAssistant } from "@/components/ai-assistant";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata = {
  title: {
    default: "DealJunction — Community Buy & Sell Marketplace",
    template: "%s | DealJunction",
  },
  description:
    "DealJunction is a trusted community marketplace to buy and sell pre-owned goods locally. Browse verified listings, pay securely with Stripe, and chat with our listing-grounded AI assistant.",
  keywords: ["marketplace", "buy and sell", "pre-owned", "secondhand", "community", "DealJunction"],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <Providers>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
          <AIAssistant />
        </Providers>
      </body>
    </html>
  );
}
