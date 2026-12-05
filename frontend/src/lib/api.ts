export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000"
).replace(/\/+$/, "");

export interface TernakItem {
  no: number;
  kode: string;
  jenis: string;
  ras: string;
  gender: string;
  umur: string;
  tanggalLahir: string;
  berat: string;
  status: string;
  kandang: string;
}

export interface PakanItem {
  no: number;
  nama: string;
  jenis: string;
  stok: number;
  stokMin: number;
  satuan: string;
  harga: string;
  supplier: string;
  exp: string;
}

export interface KandangItem {
  no: number;
  nama: string;
  lokasi: string;
  jenis: string;
  kapasitas: number;
  status: string;
}

export interface IncomingReceiveItem {
  id: number;
  orderNo: string;
  type: string;
  orderDate: string;
  estDelivery: string;
  dueDate: string;
  status: string;
  weight: string;
  vendor: string;
  qty: number;
}

export interface IncomingTagItem {
  id: number;
  tags: number;
  orderNo: string;
  productCode: string;
  description: string;
  width: string;
  length: string;
  pcs: string;
  weight: string;
  totalUnitCost: string;
}

export interface IncomingResponse {
  itemsToReceive?: IncomingReceiveItem[];
  tagItems?: IncomingTagItem[];
}

export interface DashboardSummary {
  total_jenis_ternak?: number;
  total_stok_pakan_kg?: number;
  total_kandang?: number;
  total_kapasitas_kandang?: number;
  total_terisi_kandang?: number;
}

export type ApiConnectionStatus = "loading" | "connected" | "offline";

interface ApiEnvelope<T> {
  status?: string;
  message?: string;
  data?: T;
}

async function httpRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${path}`;
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      ...(options.headers || {}),
    },
  });

  if (!response.ok) {
    let errorDetail = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as ApiEnvelope<unknown>;
      if (errBody?.message) {
        errorDetail = `${errorDetail}: ${errBody.message}`;
      }
    } catch {
      // ignore JSON parse failure on error responses
    }
    throw new Error(errorDetail);
  }

  const raw = (await response.json()) as ApiEnvelope<T> | T;
  if (
    raw !== null &&
    typeof raw === "object" &&
    !Array.isArray(raw) &&
    "data" in raw &&
    (raw as ApiEnvelope<T>).data !== undefined
  ) {
    return (raw as ApiEnvelope<T>).data as T;
  }

  return raw as T;
}

export const ternakApi = {
  list: () => httpRequest<TernakItem[]>("/api/ternak", { method: "GET" }),
  create: (payload: Omit<TernakItem, "no"> & { no?: number }) =>
    httpRequest<TernakItem>("/api/ternak", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<TernakItem>) =>
    httpRequest<TernakItem>(`/api/ternak/${encodeURIComponent(String(id))}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number | string) =>
    httpRequest<TernakItem>(`/api/ternak/${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    }),
};

export const pakanApi = {
  list: () => httpRequest<PakanItem[]>("/api/pakan", { method: "GET" }),
  create: (payload: Omit<PakanItem, "no"> & { no?: number }) =>
    httpRequest<PakanItem>("/api/pakan", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<PakanItem>) =>
    httpRequest<PakanItem>(`/api/pakan/${encodeURIComponent(String(id))}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number | string) =>
    httpRequest<PakanItem>(`/api/pakan/${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    }),
};

export const kandangApi = {
  list: () => httpRequest<KandangItem[]>("/api/kandang", { method: "GET" }),
  create: (payload: Omit<KandangItem, "no"> & { no?: number }) =>
    httpRequest<KandangItem>("/api/kandang", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<KandangItem>) =>
    httpRequest<KandangItem>(
      `/api/kandang/${encodeURIComponent(String(id))}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  remove: (id: number | string) =>
    httpRequest<KandangItem>(
      `/api/kandang/${encodeURIComponent(String(id))}`,
      {
        method: "DELETE",
      }
    ),
};

export const dashboardApi = {
  getSummary: () =>
    httpRequest<DashboardSummary>("/api/dashboard", { method: "GET" }),
};

export const incomingApi = {
  list: () =>
    httpRequest<IncomingResponse>("/api/incoming", { method: "GET" }),
  updateTag: (id: number, tags: number) =>
    httpRequest<IncomingTagItem>(`/api/incoming/tags/${id}`, {
      method: "PUT",
      body: JSON.stringify({ tags }),
    }),
};

export function exportRowsToCsv<T extends object>(
  filename: string,
  headers: { key: keyof T; label: string }[],
  rows: T[]
) {
  const escape = (val: unknown) => {
    const str = String(val ?? "");
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const lines = [
    headers.map((h) => escape(h.label)).join(","),
    ...rows.map((row) => headers.map((h) => escape(row[h.key])).join(",")),
  ];
  const blob = new Blob([lines.join("\n")], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
