import localFont from "next/font/local";
import { siteConfig, appConfig } from "@repo/config";
import { ThemeProvider, ThemeToggle, ThemeScript } from "@repo/ui/themes";
import { ToastProvider } from "@repo/ui/components";
import "@repo/ui/tokens.css";
import "./globals.css";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
});

export const metadata = {
  title: siteConfig.name,
  description: siteConfig.description,
};

export default function RootLayout({ children }) {
  return (
    <html lang={appConfig.locale} suppressHydrationWarning>
      <head>
        <ThemeScript />
      </head>
      <body
        className={`momentia-ui ${geistSans.variable} ${geistMono.variable}`}
      >
        <ThemeProvider>
          <ToastProvider>
            <div className="app-appearance">
              <ThemeToggle />
            </div>
            {children}
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
