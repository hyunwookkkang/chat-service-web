interface StatCardProps {
  label: string;
  value: React.ReactNode;
  suffix?: string;
}

export default function StatCard({ label, value, suffix }: StatCardProps) {
  return (
    <div className="rounded-lg border border-gray-200 bg-white p-4">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="mt-2 text-2xl font-semibold text-gray-800">
        {value ?? "-"}
        {suffix && value !== undefined && value !== null ? (
          <span className="ml-1 text-sm font-normal text-gray-400">
            {suffix}
          </span>
        ) : null}
      </p>
    </div>
  );
}
