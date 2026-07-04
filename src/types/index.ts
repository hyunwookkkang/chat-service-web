export type Role = "USER" | "AGENT" | "ADMIN";

export interface User {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  user: User;
}

export interface RefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface ChatMessage {
  id: string;
  chatRoomId: string;
  senderId: string;
  content: string;
  createdAt: string;
}

export interface QueuedPayload {
  position: number;
  message?: string;
}

export interface ChatMatchedPayload {
  chatRoomId: string;
  userId: string;
  agentId: string;
  status: string;
  room?: unknown;
}

export interface ChatEndedPayload {
  chatRoomId: string;
  status: string;
  closedAt: string;
}

export interface AgentDisconnectedPayload {
  chatRoomId: string;
  message: string;
}

export interface AdminDashboard {
  waitingCount: number;
  onlineAgentCount: number;
  activeChatCount: number;
}

export interface AdminAgent {
  agentId: string;
  name: string;
  status: string;
  activeChatCount: number;
}

export interface AdminStats {
  avgWaitTimeSeconds: number;
  avgChatDurationSeconds: number;
  totalChatsLast24h: number;
}
