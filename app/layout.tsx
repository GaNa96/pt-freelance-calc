import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Analytics } from '@vercel/analytics/next';
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: 'Portugal Recibos Verdes Tax Calculator 2027 | IRS & Segurança Social',
  description:
    'Бесплатный налоговый калькулятор для фрилансеров в Португалии (Recibos Verdes). Расчет IRS со скидкой 1-го и 2-го года, Segurança Social, лимита IVA (€15 000) и календарь дедлайнов.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">{children}<Analytics /></body>
    </html>
  );
}
