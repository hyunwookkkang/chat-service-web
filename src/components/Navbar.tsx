"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { logout as logoutApi } from "@/lib/authApi";
import { roleHome, roleLabel } from "@/lib/utils";

export default function Navbar() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);
  const clearAuth = useAuthStore((s) => s.clearAuth);

  if (!hasHydrated || !user) {
    return null;
  }

  const handleLogout = async () => {
    try {
      await logoutApi();
    } catch {
      // 로그아웃 API 실패와 무관하게 로컬 상태는 정리한다.
    }
    clearAuth();
    router.replace("/login");
  };

  return (
    <nav className="flex items-center justify-between border-b border-gray-200 bg-white px-4 py-3 sm:px-6">
      <Link href={roleHome(user.role)} className="text-sm font-semibold text-gray-800">
        실시간 CS 상담 시스템
      </Link>
      <div className="flex items-center gap-3 text-sm text-gray-600">
        <span>
          {user.name}
          <span className="ml-1 text-gray-400">({roleLabel(user.role)})</span>
        </span>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded border border-gray-300 px-3 py-1 text-gray-700 hover:bg-gray-100"
        >
          로그아웃
        </button>
      </div>
    </nav>
  );
}
