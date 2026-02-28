import type { Metadata } from "next";
import { Outfit, Lora } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/lib/auth-context";

const outfit = Outfit({
  subsets: ["latin"],
  variable: "--font-outfit",
  display: "swap",
});

const lora = Lora({
  subsets: ["latin"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Silent Spiral — Personal Awareness Companion",
  description:
    "A private, text-first self-awareness companion. Journal your thoughts, explore emotional patterns, and receive gentle reflection prompts. Not a therapy or diagnostic tool.",
  keywords: ["journaling", "emotional awareness", "self-reflection", "mental wellness", "mindfulness"],
};

export const viewport = {
  themeColor: "#6366f1",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${outfit.variable} ${lora.variable}`}>
      <body className="font-sans antialiased">
        <AuthProvider>
          {children}
          {/* Global disclaimer footer */}
          <footer
            style={{
              padding: "16px 24px",
              paddingBottom: "calc(16px + env(safe-area-inset-bottom, 0px))",
              textAlign: "center",
              fontSize: "0.75rem",
              color: "var(--text-muted)",
              borderTop: "1px solid var(--border)",
              position: "relative",
              zIndex: 0,
            }}
          >
            Silent Spiral is a personal awareness companion, not a medical or
            diagnostic tool. It does not provide clinical assessments, diagnoses,
            or treatment recommendations. If you are in distress, please reach
            out to a trusted person or a crisis helpline.
          </footer>
        </AuthProvider>
      </body>
    </html>
  );
}
