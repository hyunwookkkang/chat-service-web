"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { roleHome } from "@/lib/utils";

export default function Home() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  useEffect(() => {
    if (!hasHydrated) return;
    router.replace(user ? roleHome(user.role) : "/login");
  }, [hasHydrated, user, router]);

  return (
    <div className="flex h-[80vh] items-center justify-center text-sm text-gray-400">
      불러오는 중...
    </div>
  );
}
