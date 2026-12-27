"use client";

import { usePathname } from "next/navigation";

export default function ThemeShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const admin = pathname.startsWith("/admin");

  return (
    <div
      className={`flex min-h-screen flex-col ${
        admin ? "admin-theme bg-bone text-ink" : "shop-root bg-night text-bone"
      }`}
    >
      {children}
    </div>
  );
}