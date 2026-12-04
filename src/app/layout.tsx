import type { Metadata, Viewport } from "next";
// Pretendard: 화면에 쓰인 글자 구간의 폰트 조각만 내려받는 dynamic-subset 버전 (자체 호스팅)
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "링크나무",
  description: "내 모든 링크를 한 페이지에 모아 하나의 URL로 공유하세요.",
};

export const viewport: Viewport = {
  themeColor: "#fdf3ea",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
