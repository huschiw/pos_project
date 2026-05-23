import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "CafePOS",
  description: "ระบบ POS สำหรับร้านกาแฟและร้านอาหารขนาดเล็ก",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="th" className="h-full">
      <body className="min-h-full antialiased">{children}</body>
    </html>
  );
}
