import type { Role } from "@/types";

export function roleLabel(role: Role): string {
  switch (role) {
    case "USER":
      return "고객";
    case "AGENT":
      return "상담사";
    case "ADMIN":
      return "관리자";
    default:
      return role;
  }
}

export function roleHome(role: Role): string {
  switch (role) {
    case "USER":
      return "/customer";
    case "AGENT":
      return "/agent";
    case "ADMIN":
      return "/admin";
    default:
      return "/login";
  }
}

export function formatSeconds(seconds?: number | null): string {
  if (seconds === undefined || seconds === null || Number.isNaN(seconds)) {
    return "-";
  }
  const total = Math.max(0, Math.round(seconds));
  const minutes = Math.floor(total / 60);
  const secs = total % 60;
  if (minutes <= 0) {
    return `${secs}초`;
  }
  return `${minutes}분 ${secs}초`;
}

export function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString("ko-KR", {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
}

export function getErrorMessage(err: unknown, fallback: string): string {
  if (
    typeof err === "object" &&
    err !== null &&
    "response" in err &&
    typeof (err as { response?: { data?: { message?: unknown } } }).response
      ?.data?.message !== "undefined"
  ) {
    const message = (err as { response?: { data?: { message?: unknown } } })
      .response?.data?.message;
    if (typeof message === "string") return message;
    if (Array.isArray(message)) return message.join(", ");
  }
  if (err instanceof Error) return err.message;
  return fallback;
}
