"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/authStore";
import { roleHome } from "@/lib/utils";
import type { Role } from "@/types";

interface AuthGuardProps {
  allow: Role[];
  children: React.ReactNode;
}

export default function AuthGuard({ allow, children }: AuthGuardProps) {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const hasHydrated = useAuthStore((s) => s.hasHydrated);

  const authorized = !!user && allow.includes(user.role);

  useEffect(() => {
    if (!hasHydrated) return;
    if (!user) {
      router.replace("/login");
      return;
    }
    if (!allow.includes(user.role)) {
      router.replace(roleHome(user.role));
    }
  }, [hasHydrated, user, allow, router]);

  if (!hasHydrated || !authorized) {
    return (
      <div className="flex h-[60vh] items-center justify-center text-sm text-gray-400">
        불러오는 중...
      </div>
    );
  }

  return <>{children}</>;
}
