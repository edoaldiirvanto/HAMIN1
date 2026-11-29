import type { Metadata, Viewport } from "next";
import "./globals.css";

export const viewport: Viewport = {
  themeColor: "#123D32",
  width: "device-width",
  initialScale: 1,
};

export const metadata: Metadata = {
  title: "Looop — Connecting Waste, Creating Value",
  description: "Platform digital terintegrasi pengelolaan sampah dan ekonomi sirkular",
  manifest: "/manifest.json",
  icons: {
    icon: [
      { url: "/assets/looop-favicon.png", sizes: "32x32", type: "image/png" },
      { url: "/assets/looop-icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    apple: [
      { url: "/assets/looop-icon-192.png", sizes: "192x192", type: "image/png" },
    ],
    shortcut: "/assets/looop-favicon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <head>
        <link rel="icon" href="/assets/looop-favicon.png" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/looop-icon-192.png" />
      </head>
      <body className="font-sans bg-looop-bg text-looop-text antialiased min-h-screen">
        {children}
      </body>
    </html>
  );
}
