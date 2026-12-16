import {
  Inter,
  Plus_Jakarta_Sans,
  Instrument_Serif,
  Caveat,
  Manrope,
  JetBrains_Mono,
} from "next/font/google";
import { siteConfig, appConfig } from "@repo/config";
import { homeContent } from "@repo/content";
import { ThemeProvider, ThemeScript } from "@repo/ui/themes";
import { ToastProvider } from "@repo/ui/components";
import { MotionProvider } from "@repo/ui/animations";
import { AuthProvider } from "../components/auth/AuthProvider.jsx";
import "@repo/ui/tokens.css";
import "./globals.css";
import "./cinematic.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
const cinematicBody = Manrope({ subsets: ["latin"], display: "swap", variable: "--font-manrope" });
const cinematicMono = JetBrains_Mono({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-jetbrains-mono" });
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});
const editorial = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  style: ["normal", "italic"],
  display: "swap",
  variable: "--font-instrument-serif",
});
const handwriting = Caveat({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-caveat",
});

export const metadata = {
  title: `${siteConfig.name} — ${homeContent.metadata.title}`,
  description: siteConfig.description,
  icons: { icon: "/brand/momentia-mark.svg" },
  openGraph: {
    title: `${siteConfig.name} — ${homeContent.metadata.title}`,
    description: siteConfig.description,
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: `${siteConfig.name} — ${homeContent.metadata.title}`,
    description: siteConfig.description,
  },
  other: { "page-type": "software", "site-kind": "software" },
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#111111" },
  ],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang={appConfig.locale}
      data-type="software"
      data-motion
      suppressHydrationWarning
    >
      <head>
        <ThemeScript />
      </head>
      <body
        className={`momentia-ui ${inter.variable} ${jakarta.variable} ${editorial.variable} ${handwriting.variable} ${cinematicBody.variable} ${cinematicMono.variable}`}
      >
        <ThemeProvider>
          <MotionProvider>
            <ToastProvider>
              <AuthProvider>{children}</AuthProvider>
            </ToastProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
