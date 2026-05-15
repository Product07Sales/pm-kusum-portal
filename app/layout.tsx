import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PM-Kusum Solar Pump Portal | Indian Bank × UP Agriculture",
  description: "Apply, pay, and track your PM-Kusum Solar Pump application.",
  manifest: "/manifest.json"
};

export const viewport: Viewport = {
  themeColor: "#5C0F2C"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="hi">
      <body className="min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
