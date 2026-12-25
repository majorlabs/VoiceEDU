import type { Metadata, Viewport } from "next";
import { Caveat, Schibsted_Grotesk } from "next/font/google";
import "./globals.css";

const body = Schibsted_Grotesk({ variable: "--font-body", subsets: ["latin"] });
const handwriting = Caveat({ variable: "--font-handwriting", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VoiceEDU",
  description: "Snap your notes. Hear the quiz. Answer out loud.",
};

export const viewport: Viewport = { themeColor: "#0a0a0a" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${body.variable} ${handwriting.variable} antialiased`}>
      <body>{children}</body>
    </html>
  );
}
