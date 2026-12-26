import type { Metadata } from "next";
import "@fontsource-variable/source-sans-3";
import "@fontsource-variable/source-serif-4";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { OnboardingProvider } from "@/components/onboarding/OnboardingContext";
import Nav from "@/components/Nav";

export const metadata: Metadata = {
  title: "Zulu Fund — Lending Platform",
  description:
    "Zulu Fund by Zulu Tech PLC: a lending platform MVP — applications, loan sizer, appraisals, decisions and early-warning loan book.",
  icons: {
    icon: [
      { url: "/icons/favicon-48.png", sizes: "48x48", type: "image/png" },
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
  },
};

const themeBoot = `(function(){document.documentElement.classList.add("zf-js");try{var k="zulu-fund-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBoot }} />
      </head>
      <body className="font-sans">
        <StoreProvider>
          <OnboardingProvider>
            <Nav>{children}</Nav>
          </OnboardingProvider>
        </StoreProvider>
      </body>
    </html>
  );
}
