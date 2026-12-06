import type { Metadata } from "next";
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-display",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-mono",
});

export const metadata: Metadata = {
  title: "Miruro Kino Plugin Studio",
  description:
    "Plugin de Kino para Miruro con middleware de errores y logs, pantalla Flutter/TV, compartir en Kino Social e inspector de pruebas.",
  openGraph: {
    title: "Miruro Kino Plugin Studio",
    description:
      "Plugin de Kino para Miruro con middleware de errores y logs, pantalla Flutter/TV, compartir en Kino Social e inspector de pruebas.",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Miruro Kino Plugin Studio",
    description:
      "Plugin de Kino para Miruro con middleware de errores y logs, pantalla Flutter/TV, compartir en Kino Social e inspector de pruebas.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="es"
      className={`${plusJakarta.variable} ${dmSans.variable} ${jetbrainsMono.variable}`}
    >
      <body
        className="min-h-screen bg-slate-50 text-slate-900 antialiased selection:bg-indigo-100 selection:text-indigo-900"
        suppressHydrationWarning
      >
        {children}
      </body>
    </html>
  );
}
