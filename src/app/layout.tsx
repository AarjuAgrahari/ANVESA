import type { Metadata } from "next";
import { Inter, Space_Grotesk } from "next/font/google";
import { MotionConfig } from "framer-motion";
import { CosmicBackdrop } from "@/components/layout/CosmicBackdrop";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { GuestSessionProvider } from "@/lib/guest-session";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "ANVESA — Explore Beyond What You Know",
    template: "%s · ANVESA",
  },
  description:
    "An interactive scientific research laboratory, academic discovery engine, and personal workspace for students, researchers, and curious minds.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="relative flex min-h-full flex-col bg-[#0B1020] text-[#F3F5FA] selection:bg-[#55D6BE]/25">
        <MotionConfig reducedMotion="user">
          <GuestSessionProvider>
            <CosmicBackdrop />
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
          </GuestSessionProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
