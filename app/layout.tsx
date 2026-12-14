import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MotionBootScript } from "@/components/motion/boot-script";
import { MotionProvider } from "@/components/motion/motion-provider";
import { siteUrl } from "@/lib/site";
import "./globals.css";
// Self-hosted by next/font (no request to Google at runtime). The CSS
// variables feed --serif, --sans and --mono in globals.css.
// Newsreader is variable in weight and optical size (opsz), so display sizes
// get the tighter headline cut automatically.
const serif = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  axes: ["opsz"],
  variable: "--font-serif",
});
const sans = Geist({ subsets: ["latin"], variable: "--font-sans" });
const mono = Geist_Mono({ subsets: ["latin"], variable: "--font-mono" });
export const viewport: Viewport = {
  themeColor: "#ffffff", // --background, behind the sticky header
};
export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "ImperialDAO — Imperial Fintech & Blockchain Society",
    template: "%s | ImperialDAO",
  },
  description:
    "Imperial Fintech & Blockchain Society: student research, a paper fund and IFBS Consensus, at Imperial College London.",
  openGraph: {
    title: "ImperialDAO",
    description:
      "Imperial Fintech & Blockchain Society: student research, a paper fund and IFBS Consensus, at Imperial College London.",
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
