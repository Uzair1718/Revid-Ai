import type { Metadata } from "next";
import { Inter, Playfair_Display, Outfit } from "next/font/google"; // Using Outfit as display font proxy
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-serif",
  subsets: ["latin"],
});

const outfit = Outfit({
  variable: "--font-display",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "REVID | AI Motion Studio",
  description: "Cinematic AI Video Editor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${inter.variable} ${playfair.variable} ${outfit.variable} antialiased bg-black text-white`}
      >
        {children}
      </body>
    </html>
  );
}
