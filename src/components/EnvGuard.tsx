"use client";

import { useEffect } from "react";

const ENV_ERROR_MESSAGE =
  "[chat-service-web] NEXT_PUBLIC_API_URL 환경변수가 설정되어 있지 않습니다. " +
  ".env.local 파일에 NEXT_PUBLIC_API_URL=http://localhost:3001 을 추가한 뒤 개발 서버를 재시작하세요. " +
  "설정하지 않으면 API 요청이 프론트엔드 자신에게 가서 404가 발생합니다.";

export default function EnvGuard() {
  useEffect(() => {
    const apiUrl = process.env.NEXT_PUBLIC_API_URL?.trim();
    if (!apiUrl) {
      console.error(ENV_ERROR_MESSAGE);
    }
  }, []);

  return null;
}
