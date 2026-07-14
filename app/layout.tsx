import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Link from "next/link";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "世界杯赛事信息与互动预测平台",
  description: "浏览世界杯赛事数据、进行比分预测、收藏球队和评论互动",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <nav className="bg-blue-600 text-white px-6 py-3">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <Link href="/" className="font-bold text-lg">
              世界杯赛事平台
            </Link>
            <div className="flex gap-4 text-sm">
              <Link href="/" className="hover:underline">
                首页
              </Link>
              <Link href="/dashboard" className="hover:underline">
                用户中心
              </Link>
              <Link href="/login" className="hover:underline">
                登录
              </Link>
              <Link href="/register" className="hover:underline">
                注册
              </Link>
            </div>
          </div>
        </nav>
        <div className="flex-1">{children}</div>
      </body>
    </html>
  );
}
