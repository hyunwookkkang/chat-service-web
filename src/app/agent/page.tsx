"use client";

import { useEffect, useRef, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import ChatWindow from "@/components/ChatWindow";
import { useSocket } from "@/hooks/useSocket";
import { useAuthStore } from "@/store/authStore";
import type { ChatMatchedPayload, ChatMessage } from "@/types";

function AgentPage() {
  const user = useAuthStore((s) => s.user);
  const [online, setOnline] = useState(false);
  const socket = useSocket(online);

  const [chatRoomId, setChatRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const chatRoomIdRef = useRef<string | null>(null);
  chatRoomIdRef.current = chatRoomId;

  useEffect(() => {
    if (!socket) return;

    const handleMatched = (payload: ChatMatchedPayload) => {
      setChatRoomId(payload.chatRoomId);
      setMessages([]);
      setNotice(null);
    };

    const handleMessage = (payload: ChatMessage) => {
      if (payload.chatRoomId !== chatRoomIdRef.current) return;
      setMessages((prev) => [...prev, payload]);
    };

    const handleEnded = () => {
      setNotice("상담이 종료되었습니다.");
      setChatRoomId(null);
      setMessages([]);
    };

    socket.on("chat_matched", handleMatched);
    socket.on("receive_message", handleMessage);
    socket.on("chat_ended", handleEnded);

    return () => {
      socket.off("chat_matched", handleMatched);
      socket.off("receive_message", handleMessage);
      socket.off("chat_ended", handleEnded);
    };
  }, [socket]);

  useEffect(() => {
    if (!online) {
      setChatRoomId(null);
      setMessages([]);
      setNotice(null);
    }
  }, [online]);

  const handleSendMessage = (content: string) => {
    if (!socket || !chatRoomId) return;
    socket.emit("send_message", { chatRoomId, content });
  };

  const handleEndConsultation = () => {
    if (!socket || !chatRoomId) return;
    socket.emit("end_consultation", { chatRoomId });
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-lg font-semibold text-gray-800">상담사 콘솔</h1>
        <label className="flex items-center gap-2 text-sm text-gray-700">
          <span>{online ? "온라인" : "오프라인"}</span>
          <button
            type="button"
            role="switch"
            aria-checked={online}
            onClick={() => setOnline((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              online ? "bg-blue-500" : "bg-gray-300"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                online ? "translate-x-5" : "translate-x-0.5"
              }`}
            />
          </button>
        </label>
      </div>

      {notice && (
        <p className="mb-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-700">
          {notice}
        </p>
      )}

      {!online && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-white py-16">
          <p className="text-sm text-gray-500">
            오프라인 상태입니다. 온라인으로 전환하면 상담이 배정됩니다.
          </p>
        </div>
      )}

      {online && !chatRoomId && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-white py-16">
          <p className="text-sm text-gray-500">상담 배정을 기다리는 중입니다...</p>
        </div>
      )}

      {online && chatRoomId && (
        <ChatWindow
          title="고객과 대화 중"
          messages={messages}
          currentUserId={user.id}
          onSendMessage={handleSendMessage}
          headerRight={
            <button
              type="button"
              onClick={handleEndConsultation}
              className="rounded border border-red-300 px-3 py-1 text-xs font-medium text-red-600 hover:bg-red-50"
            >
              상담 종료
            </button>
          }
        />
      )}
    </div>
  );
}

export default function AgentPageWrapper() {
  return (
    <AuthGuard allow={["AGENT"]}>
      <AgentPage />
    </AuthGuard>
  );
}
