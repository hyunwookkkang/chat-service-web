"use client";

import { useCallback, useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import StatCard from "@/components/StatCard";
import { api } from "@/lib/api";
import { formatSeconds, getErrorMessage } from "@/lib/utils";
import type { AdminAgent, AdminDashboard, AdminStats } from "@/types";

const POLL_INTERVAL_MS = 5000;

function AdminPage() {
  const [dashboard, setDashboard] = useState<AdminDashboard | null>(null);
  const [agents, setAgents] = useState<AdminAgent[]>([]);
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchAll = useCallback(async () => {
    try {
      const [dashboardRes, agentsRes, statsRes] = await Promise.all([
        api.get<AdminDashboard>("/api/admin/dashboard"),
        api.get<AdminAgent[]>("/api/admin/agents"),
        api.get<AdminStats>("/api/admin/stats"),
      ]);
      setDashboard(dashboardRes.data);
      setAgents(agentsRes.data);
      setStats(statsRes.data);
      setError(null);
    } catch (err) {
      setError(getErrorMessage(err, "데이터를 불러오지 못했습니다."));
    }
  }, []);

  useEffect(() => {
    fetchAll();
    const interval = setInterval(fetchAll, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [fetchAll]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-6 text-lg font-semibold text-gray-800">
        관리자 대시보드
      </h1>

      {error && (
        <p className="mb-4 rounded bg-red-50 px-3 py-2 text-sm text-red-600">
          {error}
        </p>
      )}

      <section>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard label="대기 인원" value={dashboard?.waitingCount} suffix="명" />
          <StatCard
            label="온라인 상담사 수"
            value={dashboard?.onlineAgentCount}
            suffix="명"
          />
          <StatCard
            label="진행 중 상담 수"
            value={dashboard?.activeChatCount}
            suffix="건"
          />
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">
          상담사 목록
        </h2>
        <div className="overflow-hidden rounded-lg border border-gray-200 bg-white">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 text-xs text-gray-500">
              <tr>
                <th className="px-4 py-2">이름</th>
                <th className="px-4 py-2">상태</th>
                <th className="px-4 py-2">배정 수</th>
              </tr>
            </thead>
            <tbody>
              {agents.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-4 py-6 text-center text-gray-400">
                    상담사 데이터가 없습니다.
                  </td>
                </tr>
              ) : (
                agents.map((agent) => (
                  <tr key={agent.agentId} className="border-t border-gray-100">
                    <td className="px-4 py-2 text-gray-800">{agent.name}</td>
                    <td className="px-4 py-2">
                      <span
                        className={`rounded px-2 py-0.5 text-xs ${
                          agent.status === "ONLINE"
                            ? "bg-green-50 text-green-600"
                            : "bg-gray-100 text-gray-500"
                        }`}
                      >
                        {agent.status}
                      </span>
                    </td>
                    <td className="px-4 py-2 text-gray-800">
                      {agent.activeChatCount}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-10">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">통계</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <StatCard
            label="평균 대기시간"
            value={formatSeconds(stats?.avgWaitTimeSeconds)}
          />
          <StatCard
            label="평균 상담시간"
            value={formatSeconds(stats?.avgChatDurationSeconds)}
          />
          <StatCard
            label="최근 24시간 총 상담 수"
            value={stats?.totalChatsLast24h}
            suffix="건"
          />
        </div>
      </section>
    </div>
  );
}

export default function AdminPageWrapper() {
  return (
    <AuthGuard allow={["ADMIN"]}>
      <AdminPage />
    </AuthGuard>
  );
}
