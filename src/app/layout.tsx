import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "邮箱聚合系统",
  description: "多邮箱聚合管理客户端",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="zh-CN" suppressHydrationWarning>
      <body className="min-h-screen bg-background antialiased">
        {children}
      </body>
    </html>
  );
}
