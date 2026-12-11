import type { Metadata } from "next";
import { Header } from "@/components/header";
import { Footer } from "@/components/footer";
import { MotionBootScript } from "@/components/motion/boot-script";
import { MotionProvider } from "@/components/motion/motion-provider";
import "./globals.css";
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
    <html lang="en-GB" suppressHydrationWarning>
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
