import { Inter, Plus_Jakarta_Sans, Instrument_Serif } from "next/font/google";
import { ThemeProvider, ThemeScript } from "@repo/ui/themes";
import { MotionProvider } from "@repo/ui/animations";
import { EditorAuthProvider } from "../components/auth/EditorAuthProvider.jsx";
import { ToastProvider } from "@repo/ui/components";
import { studioContent } from "@repo/content";
import "@repo/ui/tokens.css";
import "./studio.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});
const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-plus-jakarta-sans",
});
const serif = Instrument_Serif({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  variable: "--font-instrument-serif",
});
export const metadata = {
  ...studioContent.metadata,
  robots: { index: false, follow: false },
  icons: { icon: "/brand/momentia-mark.svg" },
  other: { "page-type": "software", "site-kind": "software" },
};
export const viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function StudioLayout({ children }) {
  return (
    <html lang="en" data-type="software" suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`momentia-ui ${inter.variable} ${jakarta.variable} ${serif.variable}`}
      >
        <ThemeProvider>
          <MotionProvider>
            <ToastProvider>
              <EditorAuthProvider>{children}</EditorAuthProvider>
            </ToastProvider>
          </MotionProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
