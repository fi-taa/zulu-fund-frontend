import type { Metadata } from "next";
import { Source_Sans_3, Source_Serif_4 } from "next/font/google";
import "./globals.css";
import { StoreProvider } from "@/lib/store";
import { OnboardingProvider } from "@/components/onboarding/OnboardingContext";
import Nav from "@/components/Nav";

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  variable: "--font-source-sans",
  display: "swap",
});

const sourceSerif = Source_Serif_4({
  subsets: ["latin"],
  variable: "--font-source-serif",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Zulu Fund — Lending Platform",
  description:
    "Zulu Fund by Zulu Tech PLC: a lending platform MVP — applications, loan sizer, appraisals, decisions and early-warning loan book.",
};

const themeBoot = `(function(){try{var k="zulu-fund-theme";var t=localStorage.getItem(k);if(t!=="light"&&t!=="dark")t=window.matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light";document.documentElement.setAttribute("data-theme",t);}catch(e){}})();`;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${sourceSans.variable} ${sourceSerif.variable}`} suppressHydrationWarning>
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
