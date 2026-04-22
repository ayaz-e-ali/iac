import type { Metadata } from "next";
import localFont from 'next/font/local'

import "./globals.css";

const geistSans = localFont({
  src: './fonts/Geist-VariableFont_wght.ttf',
  variable: '--font-geist-sans',
  display: 'swap',
})

export const metadata: Metadata = {
  title: "Next.js Prisma CRUD",
  description: "A simple CRUD app with Prisma, SQLite, and shadcn-style UI.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`dark ${geistSans.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-neutral-950 text-neutral-50">{children}</body>
    </html>
  );
}
