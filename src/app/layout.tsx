import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "PlayBoard — Interactive AI Whiteboard & Play-Card Tutor",
  description:
    "Learn any concept visually with an animated AI whiteboard, reactive tutor avatar, and interactive play cards.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen">{children}</body>
    </html>
  );
}
