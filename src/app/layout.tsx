import type { Metadata } from "next";
import "./globals.css";
import EnvGuard from "@/components/EnvGuard";
import Navbar from "@/components/Navbar";

export const metadata: Metadata = {
  title: "실시간 CS 상담 시스템",
  description: "실시간 CS 상담 및 자동 배정 시스템",
};

const ENV_ERROR_MESSAGE =
  "[chat-service-web] NEXT_PUBLIC_API_URL 환경변수가 설정되어 있지 않습니다. " +
  ".env.local 파일에 NEXT_PUBLIC_API_URL=http://localhost:3001 을 추가한 뒤 개발 서버를 재시작하세요. " +
  "설정하지 않으면 API 요청이 프론트엔드 자신에게 가서 404가 발생합니다.";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  if (process.env.NODE_ENV === "development" && !process.env.NEXT_PUBLIC_API_URL?.trim()) {
    console.error(ENV_ERROR_MESSAGE);
  }

  return (
    <html lang="ko">
      <body className="min-h-screen bg-gray-50 text-gray-900 antialiased">
        <EnvGuard />
        <Navbar />
        <main>{children}</main>
      </body>
    </html>
  );
}
