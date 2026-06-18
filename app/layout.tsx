import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Character Supabase PoC",
  description: "Minimal Next.js and Supabase backup/restore proof of concept",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
