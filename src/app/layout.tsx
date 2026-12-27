import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ThemeShell from "@/components/ThemeShell";

export const metadata: Metadata = {
  title: "Thrift Drop",
  description: "One-of-a-kind secondhand pieces. Once it's gone, it's gone.",
};

// Runs before the page paints, so a visitor who chose light mode never sees a dark flash
const THEME_SCRIPT =
  "try{if(localStorage.getItem('td-theme')==='light'){document.documentElement.classList.add('light-theme')}}catch(e){}";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="antialiased">
        <ThemeShell>
          <SiteHeader />
          <div className="flex-1">{children}</div>
          <SiteFooter />
        </ThemeShell>
      </body>
    </html>
  );
}