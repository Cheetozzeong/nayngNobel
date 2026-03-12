import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "nayngNobel",
  description: "자소서 초안 작성을 위한 사전 입력 워크벤치",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body className="antialiased">{children}</body>
    </html>
  );
}
