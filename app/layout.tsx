import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, DM_Sans, IBM_Plex_Mono } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MotionBootScript } from "@/components/motion/boot-script";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";
// Self-hosted by next/font (no request to Google at runtime). The CSS
// variables feed --serif, --sans and --mono in globals.css.
const serif = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600"],
  style: ["normal", "italic"],
  variable: "--font-serif",
});
const sans = DM_Sans({ subsets: ["latin"], variable: "--font-sans" });
const mono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-mono",
});
export const viewport: Viewport = {
  themeColor: "#f8f6f0", // --paper, behind the sticky header
};
export const metadata: Metadata = {
  title: {
    default: "ImperialDAO — Research. Build. Together.",
    template: "%s | ImperialDAO",
  },
  description:
    "Imperial Fintech & Blockchain Society. A student community at Imperial College London exploring finance, crypto research and open-source engineering.",
  openGraph: {
    title: "ImperialDAO",
    description:
      "Research with conviction. Build with purpose. Imperial Fintech & Blockchain Society.",
    type: "website",
    locale: "en_GB",
  },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // suppressHydrationWarning: the boot script adds classes to <html> before
  // React hydrates, so its className differs from the server markup.
  return (
    <html
      lang="en-GB"
      className={`${serif.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <MotionBootScript />
      </head>
      <body>
        <MotionProvider>
          <a href="#main-content" className="skip-link">
            Skip to content
          </a>
          <Header />
          <main id="main-content">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
