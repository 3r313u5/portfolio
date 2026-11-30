import type { Metadata } from "next";
import { Space_Grotesk, Plus_Jakarta_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-display",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const jetbrainsMono = JetBrains_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

export const metadata: Metadata = {
  title: "Daniel Martín · Fullstack TypeScript & AI Systems",
  description:
    "Portfolio interactivo de Daniel Martín: sistemas agénticos deterministas, desarrollo fullstack en TypeScript/PostgreSQL e infraestructura self-hosted en Linux y Docker.",
  openGraph: {
    title: "Daniel Martín · Fullstack TypeScript & AI Systems",
    description:
      "Sistemas agénticos con control humano, aplicaciones web interactivas y despliegue self-hosted.",
    type: "website",
    locale: "es_ES",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${spaceGrotesk.variable} ${plusJakarta.variable} ${jetbrainsMono.variable} dark scroll-smooth antialiased`}
    >
      <body className="min-h-screen bg-[#06080f] text-slate-100 selection:bg-sky-400/30 selection:text-sky-100">
        {children}
      </body>
    </html>
  );
}
