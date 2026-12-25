import type { Metadata, Viewport } from "next";
import { Baloo_2, Mukta } from "next/font/google";
import Link from "next/link";
import "./globals.css";

const heading = Baloo_2({
  variable: "--font-heading",
  subsets: ["latin", "devanagari"],
  weight: ["700"],
});

const body = Mukta({
  variable: "--font-body",
  subsets: ["latin", "devanagari"],
  weight: ["400", "600"],
});

export const metadata: Metadata = {
  title: "VoiceEDU",
  description: "Snap your notes. Hear the quiz. Answer out loud.",
};

export const viewport: Viewport = { themeColor: "#fbfcfe" };

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable} antialiased`}>
      <body className="min-h-dvh">
        <div className="mx-auto w-full max-w-lg px-5 pb-12">
          <header className="py-4">
            <Link href="/" className="inline-flex min-h-11 items-center font-display text-xl">
              VoiceEDU
            </Link>
          </header>
          <main>{children}</main>
        </div>
      </body>
    </html>
  );
}
