"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { login, signup } from "@/lib/authApi";
import { useAuthStore } from "@/store/authStore";
import { roleHome, getErrorMessage } from "@/lib/utils";
import type { Role } from "@/types";

type Tab = "login" | "signup";

export default function LoginPage() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);

  const [tab, setTab] = useState<Tab>("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [loginForm, setLoginForm] = useState({ email: "", password: "" });
  const [signupForm, setSignupForm] = useState({
    email: "",
    password: "",
    name: "",
    role: "USER" as Role,
  });

  const switchTab = (nextTab: Tab) => {
    setTab(nextTab);
    setError(null);
    setSuccessMessage(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await login(loginForm);
      setAuth(res.user, res.accessToken, res.refreshToken);
      router.replace(roleHome(res.user.role));
    } catch (err) {
      setError(getErrorMessage(err, "로그인에 실패했습니다."));
    } finally {
      setLoading(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      await signup(signupForm);
      setSuccessMessage("회원가입이 완료되었습니다. 로그인해주세요.");
      setLoginForm({ email: signupForm.email, password: "" });
      setTab("login");
    } catch (err) {
      setError(getErrorMessage(err, "회원가입에 실패했습니다."));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[80vh] items-center justify-center px-4">
      <div className="w-full max-w-sm rounded-lg border border-gray-200 bg-white p-6 shadow-sm">
        <h1 className="mb-6 text-center text-lg font-semibold text-gray-800">
          실시간 CS 상담 시스템
        </h1>

        <div className="mb-6 grid grid-cols-2 rounded-md border border-gray-200 bg-gray-50 p-1 text-sm font-medium">
          <button
            type="button"
            onClick={() => switchTab("login")}
            className={`rounded py-1.5 ${
              tab === "login"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500"
            }`}
          >
            로그인
          </button>
          <button
            type="button"
            onClick={() => switchTab("signup")}
            className={`rounded py-1.5 ${
              tab === "signup"
                ? "bg-white text-gray-900 shadow-sm"
                : "text-gray-500"
            }`}
          >
            회원가입
          </button>
        </div>

        {error && (
          <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">
            {error}
          </p>
        )}
        {successMessage && (
          <p className="mb-4 rounded bg-green-50 px-3 py-2 text-sm text-green-600">
            {successMessage}
          </p>
        )}

        {tab === "login" ? (
          <form onSubmit={handleLoginSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">
                이메일
              </label>
              <input
                type="email"
                required
                value={loginForm.email}
                onChange={(e) =>
                  setLoginForm((f) => ({ ...f, email: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">
                비밀번호
              </label>
              <input
                type="password"
                required
                value={loginForm.password}
                onChange={(e) =>
                  setLoginForm((f) => ({ ...f, password: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? "로그인 중..." : "로그인"}
            </button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit} className="space-y-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">
                이름
              </label>
              <input
                type="text"
                required
                value={signupForm.name}
                onChange={(e) =>
                  setSignupForm((f) => ({ ...f, name: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">
                이메일
              </label>
              <input
                type="email"
                required
                value={signupForm.email}
                onChange={(e) =>
                  setSignupForm((f) => ({ ...f, email: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">
                비밀번호
              </label>
              <input
                type="password"
                required
                minLength={4}
                value={signupForm.password}
                onChange={(e) =>
                  setSignupForm((f) => ({ ...f, password: e.target.value }))
                }
                className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-blue-400"
              />
            </div>
            <div>
              <span className="mb-1 block text-xs text-gray-500">
                가입 유형
              </span>
              <div className="flex gap-4 text-sm text-gray-700">
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="role"
                    checked={signupForm.role === "USER"}
                    onChange={() =>
                      setSignupForm((f) => ({ ...f, role: "USER" }))
                    }
                  />
                  고객
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="radio"
                    name="role"
                    checked={signupForm.role === "AGENT"}
                    onChange={() =>
                      setSignupForm((f) => ({ ...f, role: "AGENT" }))
                    }
                  />
                  상담사
                </label>
              </div>
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full rounded bg-blue-500 py-2 text-sm font-medium text-white hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? "가입 중..." : "회원가입"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
