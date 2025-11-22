"use client";

import "./globals.css";
import { Inter } from "next/font/google";
import { useState } from "react";
import { ThemeProvider } from "@/components/theme-provider";

const inter = Inter({ subsets: ["latin"] });

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [theme, setTheme] = useState<"light" | "dark">("dark");

  return (
    <html lang="en" data-theme={theme}>
      <body className={`${inter.className}`}>
        <ThemeProvider value={{ theme, setTheme }}>{children}</ThemeProvider>
      </body>
    </html>
  );
}
