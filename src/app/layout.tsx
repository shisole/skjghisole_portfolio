import "./globals.css";
import { type Metadata } from "next";

export const metadata: Metadata = {
  title: "Stephen Karl Hisole | Portfolio",
  description: "Building things on the internet while pretending to understand what I'm doing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-black text-white overflow-hidden">{children}</body>
    </html>
  );
}
