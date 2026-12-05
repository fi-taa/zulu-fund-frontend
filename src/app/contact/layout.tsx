import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Contact | Zulu Fund",
  description: "Ask for a walkthrough or a pilot conversation about Zulu Fund, lending operations software by Zulu Tech PLC.",
};

export default function ContactLayout({ children }: { children: ReactNode }) {
  return children;
}
