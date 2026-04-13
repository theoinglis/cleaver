import type { Metadata } from "next";
import { Nunito, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/sidebar";
import { getCurrentUser } from "@/lib/auth";
import "./globals.css";

const nunito = Nunito({
  variable: "--font-nunito",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mealie",
  description: "Your recipe collection",
};

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const user = await getCurrentUser();

  return (
    <html lang="en" className={`${nunito.variable} ${geistMono.variable}`}>
      <body>
        <Sidebar user={user}>{children}</Sidebar>
      </body>
    </html>
  );
}
