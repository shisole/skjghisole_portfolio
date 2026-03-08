import "./globals.css";
import { type Metadata } from "next";
import { JetBrains_Mono } from "next/font/google";

const mono = JetBrains_Mono({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Stephen Karl Hisole | Portfolio",
  description: "Building things on the internet while pretending to understand what I'm doing.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className={`${mono.className} bg-black text-white overflow-hidden`}>{children}</body>
    </html>
  );
}
