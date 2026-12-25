import type { Metadata, Viewport } from "next";
import { Caveat, Marcellus, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const body = Schibsted_Grotesk({ variable: "--font-body", subsets: ["latin"] });
const display = Marcellus({ variable: "--font-display", subsets: ["latin"], weight: "400" });
const handwriting = Caveat({ variable: "--font-handwriting", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VoiceEDU",
  description: "Turn your class notes into a quiz that talks to you. Take a photo, answer out loud, and find out what you still need to learn.",
};

export const viewport: Viewport = { themeColor: "#080706" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${display.variable} ${handwriting.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
