import type { Metadata } from "next";
import { Nunito, Geist_Mono } from "next/font/google";
import { Sidebar } from "@/components/sidebar";
import { ServiceWorkerRegister } from "@/components/sw-register";
import { InstallBanner } from "@/components/install-prompt";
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
  title: "Cleaver",
  description: "Your recipe collection",
  manifest: "/manifest.json",
  themeColor: "#c4a08a",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Cleaver",
  },
  viewport: {
    width: "device-width",
    initialScale: 1,
    viewportFit: "cover",
  },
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
        <ServiceWorkerRegister />
        <InstallBanner />
        <Sidebar user={user}>{children}</Sidebar>
      </body>
    </html>
  );
}
