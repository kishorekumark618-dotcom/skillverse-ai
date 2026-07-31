import type { Metadata } from "next";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { PreferencesProvider } from "@/context/PreferencesContext";
import PreferencesModal from "@/components/PreferencesModal";
import DevToolsWidget from "@/components/DevToolsWidget";

export const metadata: Metadata = {
  title: "SkillVerse – Intelligent Learning, Practice & Certification",
  description: "Learn modern skills with AI tutor assistance, hands-on coding playgrounds, interactive labs, and verified certificates.",
  icons: {
    icon: "/favicon.ico",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="bg-gradient-mesh min-h-screen antialiased">
        <AuthProvider>
          <PreferencesProvider>
            {children}
            <PreferencesModal />
            <DevToolsWidget />
          </PreferencesProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
