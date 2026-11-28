import type { Metadata } from "next";
import GuidePage from "./huong-dan/page";

export const metadata: Metadata = {
  title: "SmartBuy AI - Hướng dẫn sử dụng",
  description: "Bắt đầu tại đây để đăng ký và mua sắm cùng SmartBuy.",
};

export default function HomePage() {
  return <GuidePage />;
}
