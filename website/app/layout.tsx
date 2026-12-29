import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Hire4U",
  description: "Company research and role analysis",
  icons: {
    icon: "/hire4u-icon.png",
    shortcut: "/hire4u-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased">{children}</body>
    </html>
  );
}
