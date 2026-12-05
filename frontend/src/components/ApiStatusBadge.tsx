import { API_BASE_URL, type ApiConnectionStatus } from "@/lib/api";

interface ApiStatusBadgeProps {
  status: ApiConnectionStatus;
  onRetry?: () => void;
}

export default function ApiStatusBadge({
  status,
  onRetry,
}: ApiStatusBadgeProps) {
  const label =
    status === "loading"
      ? "Menghubungkan HTTP API..."
      : status === "connected"
        ? `HTTP API Terhubung (${API_BASE_URL})`
        : "Mode Offline (Data Lokal)";

  const dotClass =
    status === "connected"
      ? "bg-[#09090b]"
      : status === "loading"
        ? "bg-[#71717b] animate-pulse"
        : "bg-[#a1a1aa]";

  return (
    <div className="inline-flex items-center gap-2 rounded-[8px] border border-[#e4e4e7] bg-[#f8fafc] px-2.5 py-1 text-[12px] font-medium text-[#52525c]">
      <span className={`size-2 rounded-full ${dotClass}`} />
      <span>{label}</span>
      {status === "offline" && onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="ml-1 rounded bg-[#e4e4e7] px-1.5 py-0.5 text-[11px] font-medium text-[#09090b] transition-colors hover:bg-[#d4d4d8]"
        >
          Coba Lagi
        </button>
      )}
    </div>
  );
}
