import type { Metadata, Viewport } from "next";
import { Instrument_Serif, Work_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const instrument = Instrument_Serif({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
});
const workSans = Work_Sans({
  subsets: ["latin"],
  variable: "--font-worksans",
  display: "swap",
});
const mono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Redemocrate the AI — de responder preguntas a aplicarlas",
  description:
    "Guía interactiva para quien ya usa IA todos los días pero se quedó en el chat básico. Eliges un tema, sigues la ruta y lo aplicas en tu trabajo, estudio o vida.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#F4F3EE",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es-CL" className={`${instrument.variable} ${workSans.variable} ${mono.variable}`}>
      <body className="h-full antialiased">{children}</body>
    </html>
  );
}
