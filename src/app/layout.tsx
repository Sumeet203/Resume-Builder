import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Exo_2, Commissioner, Chivo_Mono } from "next/font/google";
import "./globals.css";

const exo2 = Exo_2({
  variable: "--font-exo-2",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
});

const commissioner = Commissioner({
  variable: "--font-commissioner",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const chivoMono = Chivo_Mono({
  variable: "--font-chivo-mono",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ResuMind AI — Build a Resume That Gets You Noticed",
  description:
    "Create professional, ATS-friendly resumes powered by Google Gemini AI. Write better, present smarter, and move closer to your next opportunity.",
  icons: {
    icon: "/resumind_ai_browser_favicon.jpeg",
    apple: "/resumind_ai_browser_favicon.jpeg",
  },
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const sidebarCollapsed = cookieStore.get("sidebar-collapsed")?.value === "true";

  return (
    <html
      lang="en"
      data-sidebar-collapsed={String(sidebarCollapsed)}
      className={`${exo2.variable} ${commissioner.variable} ${chivoMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-surface text-on-surface font-body selection:bg-primary selection:text-on-primary">
        {children}
      </body>
    </html>
  );
}
