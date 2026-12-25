import type { Metadata } from "next";
import "./globals.css";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import ThemeShell from "@/components/ThemeShell";

export const metadata: Metadata = {
  title: "Thrift Drop",
  description: "One-of-a-kind secondhand pieces. Once it's gone, it's gone.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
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