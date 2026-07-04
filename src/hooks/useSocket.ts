"use client";

import { useEffect, useState } from "react";
import type { Socket } from "socket.io-client";
import { createSocket } from "@/lib/socket";
import { useAuthStore } from "@/store/authStore";

/**
 * accessToken이 있고 enabled가 true인 동안에만 소켓을 연결 상태로 유지한다.
 * (상담사 화면에서는 온라인/오프라인 토글이 곧 enabled 값이 된다)
 */
export function useSocket(enabled: boolean): Socket | null {
  const accessToken = useAuthStore((s) => s.accessToken);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    if (!enabled || !accessToken) {
      setSocket(null);
      return;
    }

    const instance = createSocket(accessToken);
    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, [enabled, accessToken]);

  return socket;
}
