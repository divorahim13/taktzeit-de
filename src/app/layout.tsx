import type { Metadata } from "next";
import {
  Instrument_Serif,
  JetBrains_Mono,
  Plus_Jakarta_Sans,
  Space_Grotesk,
} from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-sans", display: "swap" });
const spaceGrotesk = Space_Grotesk({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const instrumentSerif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});
const jetbrainsMono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono", display: "swap" });

export const metadata: Metadata = {
  title: "TaktZeit DE · ArbZG Arbeitszeiterfassung & DATEV Lohn CSV",
  description:
    "Deutsche Arbeitszeiterfassung mit deterministischer ArbZG §3–§5 Compliance-Pruefung, Nacht-/Sonntagszuschlaegen & DATEV Lohn Export.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang="de"
      className={`${plusJakarta.variable} ${spaceGrotesk.variable} ${instrumentSerif.variable} ${jetbrainsMono.variable}`}
    >
      <body className="min-h-screen bg-[var(--tz-bg)] text-[var(--tz-pine)] antialiased selection:bg-[var(--tz-lime)] selection:text-[var(--tz-pine)]">
        {children}
      </body>
    </html>
  );
}
