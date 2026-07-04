"use client";

import { useEffect, useRef, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import ChatWindow from "@/components/ChatWindow";
import { useSocket } from "@/hooks/useSocket";
import { useAuthStore } from "@/store/authStore";
import type {
  AgentDisconnectedPayload,
  ChatMatchedPayload,
  ChatMessage,
  QueuedPayload,
} from "@/types";

type Phase = "idle" | "queued" | "chatting" | "ended";

function CustomerPage() {
  const user = useAuthStore((s) => s.user);
  const socket = useSocket(true);

  const [phase, setPhase] = useState<Phase>("idle");
  const [queuePosition, setQueuePosition] = useState<number | null>(null);
  const [chatRoomId, setChatRoomId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [notice, setNotice] = useState<string | null>(null);

  const chatRoomIdRef = useRef<string | null>(null);
  chatRoomIdRef.current = chatRoomId;

  useEffect(() => {
    if (!socket) return;

    const handleQueued = (payload: QueuedPayload) => {
      setPhase("queued");
      setQueuePosition(payload.position);
    };

    const handleMatched = (payload: ChatMatchedPayload) => {
      setChatRoomId(payload.chatRoomId);
      setMessages([]);
      setNotice(null);
      setPhase("chatting");
    };

    const handleMessage = (payload: ChatMessage) => {
      if (payload.chatRoomId !== chatRoomIdRef.current) return;
      setMessages((prev) => [...prev, payload]);
    };

    const handleEnded = () => {
      setPhase("ended");
      setChatRoomId(null);
    };

    const handleAgentDisconnected = (payload: AgentDisconnectedPayload) => {
      setNotice(
        payload.message ||
          "상담사와의 연결이 끊어졌습니다. 다시 대기열에 등록합니다."
      );
      setChatRoomId(null);
      setMessages([]);
      setQueuePosition(null);
      setPhase("queued");
      socket.emit("request_consultation");
    };

    socket.on("queued", handleQueued);
    socket.on("chat_matched", handleMatched);
    socket.on("receive_message", handleMessage);
    socket.on("chat_ended", handleEnded);
    socket.on("agent_disconnected", handleAgentDisconnected);

    return () => {
      socket.off("queued", handleQueued);
      socket.off("chat_matched", handleMatched);
      socket.off("receive_message", handleMessage);
      socket.off("chat_ended", handleEnded);
      socket.off("agent_disconnected", handleAgentDisconnected);
    };
  }, [socket]);

  const handleRequestConsultation = () => {
    if (!socket) return;
    setNotice(null);
    setQueuePosition(null);
    socket.emit("request_consultation");
    setPhase("queued");
  };

  const handleSendMessage = (content: string) => {
    if (!socket || !chatRoomId) return;
    socket.emit("send_message", { chatRoomId, content });
  };

  const handleStartOver = () => {
    setNotice(null);
    setMessages([]);
    setPhase("idle");
  };

  if (!user) return null;

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-6 text-lg font-semibold text-gray-800">고객 상담</h1>

      {notice && (
        <p className="mb-4 rounded bg-yellow-50 px-3 py-2 text-sm text-yellow-700">
          {notice}
        </p>
      )}

      {phase === "idle" && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-gray-200 bg-white py-16">
          <p className="text-sm text-gray-500">
            상담이 필요하신가요? 아래 버튼을 눌러 상담을 요청해주세요.
          </p>
          <button
            type="button"
            onClick={handleRequestConsultation}
            disabled={!socket}
            className="rounded bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
          >
            상담 요청
          </button>
        </div>
      )}

      {phase === "queued" && (
        <div className="flex flex-col items-center gap-2 rounded-lg border border-gray-200 bg-white py-16">
          <p className="text-sm text-gray-600">상담사를 배정하는 중입니다...</p>
          <p className="text-2xl font-semibold text-gray-800">
            {queuePosition !== null ? `대기 순번 ${queuePosition}` : "대기 중"}
          </p>
        </div>
      )}

      {phase === "chatting" && chatRoomId && (
        <ChatWindow
          title="상담사와 대화 중"
          messages={messages}
          currentUserId={user.id}
          onSendMessage={handleSendMessage}
        />
      )}

      {phase === "ended" && (
        <div className="flex flex-col items-center gap-4 rounded-lg border border-gray-200 bg-white py-16">
          <p className="text-sm text-gray-600">상담이 종료되었습니다.</p>
          <button
            type="button"
            onClick={handleStartOver}
            className="rounded bg-blue-500 px-6 py-2 text-sm font-medium text-white hover:bg-blue-600"
          >
            새 상담 요청
          </button>
        </div>
      )}
    </div>
  );
}

export default function CustomerPageWrapper() {
  return (
    <AuthGuard allow={["USER"]}>
      <CustomerPage />
    </AuthGuard>
  );
}
