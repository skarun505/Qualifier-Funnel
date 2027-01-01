import type { Metadata } from "next";
import Link from "next/link";
import { IBM_Plex_Sans } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import { Pixel } from "@/components/Pixel";
import "./globals.css";

const ibmPlexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-ibm-plex-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Program Eligibility Check | Manipal Academy of BFSI",
  description:
    "Review program details and check your basic eligibility before applying.",
  robots: { index: false },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={ibmPlexSans.variable}>
      <body className="min-h-screen flex flex-col bg-paper text-ink">
        <Pixel />
        <div className="flex-1">{children}</div>
        <footer className="border-t border-rule mt-12">
          <div className="max-w-2xl mx-auto px-5 py-6 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-sm text-ink/75">
            <p>Operated for Manipal Academy of BFSI</p>
            <Link
              href="/privacy"
              className="underline underline-offset-4 hover:text-ink"
            >
              Privacy
            </Link>
          </div>
        </footer>
        <Analytics />
      </body>
    </html>
  );
}
