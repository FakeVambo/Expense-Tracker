import type { Metadata } from "next";
import { Outfit, DM_Sans } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  weight: ["400", "500", "600", "700", "800", "900"],
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
});

export const metadata: Metadata = {
  title: "Expenza | Personal Expense Tracker",
  description: "Track your expenses with style",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${dmSans.variable} ${outfit.variable} font-sans overflow-x-hidden antialiased`}>
        {children}

        {/* Animated Background Orbs */}
        <div className="orb w-[500px] h-[500px] bg-primary/20 top-[-10%] left-[-10%]" />
        <div className="orb w-[400px] h-[400px] bg-violet-500/20 bottom-[-10%] right-[-10%] animation-delay-2000" />

        <Toaster richColors position="top-center" theme="dark" />
      </body>
    </html>
  );
}
