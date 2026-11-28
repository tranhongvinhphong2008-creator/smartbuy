import type { Metadata } from "next";
import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

// Font hỗ trợ đầy đủ dấu tiếng Việt, tránh lỗi chữ bị lệch font hoặc vỡ dấu
const beVietnam = Be_Vietnam_Pro({
  subsets: ["vietnamese", "latin"],
  weight: ["400", "500", "700", "800", "900"],
  variable: "--font-sb",
  display: "swap",
});

export const metadata: Metadata = {
  title: "SmartBuy AI - Trợ lý mua sắm thông minh",
  description:
    "Nhập ngân sách, SmartBuy AI gợi ý sản phẩm vừa túi tiền, đã tính phí ship và voucher.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className={beVietnam.variable}>{children}</body>
    </html>
  );
}
