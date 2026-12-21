import type { Metadata } from "next";
import "./globals.css";
import { PortfolioProvider } from "@/components/PortfolioProvider";

export const metadata: Metadata = {
  title: "Kavin — Full-Stack Engineer & UI Architect",
  description:
    "Editorial portfolio of Kavin — crafting refined Next.js (TSX) web experiences powered by PHP 8 & MySQL.",
  keywords: [
    "Kavin",
    "Portfolio",
    "Next.js",
    "TypeScript",
    "PHP",
    "MySQL",
    "Full-Stack Developer",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <body className="min-h-screen antialiased">
        <PortfolioProvider>{children}</PortfolioProvider>
      </body>
    </html>
  );
}
