import { appConfig } from "@/lib/config";

export const API_BASE_URL = appConfig.apiBaseUrl;

function isHostedWithoutRemoteApi(): boolean {
  if (!appConfig.enableStandaloneFallback) return false;
  if (appConfig.hasExplicitApiBaseUrl) return false;
  if (typeof window === "undefined") return false;
  const host = window.location.hostname;
  return host !== "localhost" && host !== "127.0.0.1";
}

const AUTH_STORAGE_KEY = appConfig.authStorageKey;

export interface AuthUser {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  role: string;
}

export interface AuthSession {
  token: string;
  user: AuthUser;
}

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

export interface StorageItem {
  no: number;
  namaGudang: string;
  area: string;
  kategori: string;
  kapasitasKg: number;
  terpakaiKg: number;
  status: string;
  penanggungJawab: string;
}

export interface StaffItem {
  no: number;
  nama: string;
  email: string;
  role: string;
  area: string;
  status: string;
}

export interface SupplierItem {
  no: number;
  nama: string;
  kontak: string;
  alamat: string;
  kategori: string;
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
  itemsToReceive: IncomingReceiveItem[];
  tagItems: IncomingTagItem[];
}

export interface ReceiveIncomingPayload {
  orderNo: string;
  targetInventory: "pakan" | "ternak";
  itemName: string;
  qty: number;
  jenis: string;
  exp?: string;
  vendor: string;
  harga?: string;
}

export interface ReceiveIncomingResponse {
  order: IncomingReceiveItem | null;
  createdItem: PakanItem | TernakItem | null;
  incoming: IncomingResponse;
}

export interface DashboardSummary {
  total_jenis_ternak?: number;
  total_stok_pakan_kg?: number;
  total_kandang?: number;
  total_kapasitas_kandang?: number;
  total_incoming?: number;
  incoming_sending_count?: number;
}

export interface ReportsData {
  summary: {
    totalTernak: number;
    ternakSehat: number;
    totalStokPakanKg: number;
    pakanMenipisCount: number;
    totalKandang: number;
    totalKapasitasKandang: number;
    totalStorageCapacityKg: number;
    totalStorageUsedKg: number;
    incomingSending: number;
    incomingReceived: number;
    totalStaff: number;
    totalSuppliers: number;
  };
  ternak: TernakItem[];
  pakan: PakanItem[];
  kandang: KandangItem[];
  incoming: IncomingReceiveItem[];
  storage: StorageItem[];
}

export interface NotificationItem {
  id: string;
  type: "low_stock" | "incoming" | "storage";
  title: string;
  detail: string;
  targetPath: string;
}

export interface CalendarEventItem {
  id: string;
  date: string;
  category: string;
  title: string;
  targetPath: string;
}

export interface NotificationsResponse {
  notifications: NotificationItem[];
  calendarEvents: CalendarEventItem[];
}

interface ApiEnvelope<T> {
  status?: string;
  message?: string;
  data?: T;
}

export class ApiError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

function getStoredToken(): string | null {
  try {
    const raw = localStorage.getItem(AUTH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    return parsed?.token || null;
  } catch {
    return null;
  }
}

async function httpRequest<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  if (isHostedWithoutRemoteApi()) {
    throw new Error("Standalone front-end mode");
  }
  const url = `${API_BASE_URL}${path}`;
  const token = getStoredToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    Accept: "application/json",
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers["Authorization"] = `Bearer ${token}`;
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), appConfig.apiTimeoutMs);

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers,
      signal: options.signal ?? controller.signal,
    });
  } finally {
    clearTimeout(timeoutId);
  }

  if (!response.ok) {
    let errorMsg = `HTTP ${response.status}`;
    try {
      const errBody = (await response.json()) as ApiEnvelope<unknown>;
      if (errBody?.message) {
        errorMsg = errBody.message;
      }
    } catch {
      // ignore non-JSON error body
    }
    throw new ApiError(response.status, errorMsg);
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

export const authApi = {
  login: (email: string, password: string) =>
    httpRequest<AuthSession>("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (payload: {
    firstName: string;
    lastName: string;
    email: string;
    password: string;
    role?: string;
  }) =>
    httpRequest<AuthSession>("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  me: () => httpRequest<AuthUser>("/api/auth/me", { method: "GET" }),
  logout: () => httpRequest<unknown>("/api/auth/logout", { method: "POST" }),
};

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

export const storageApi = {
  list: () => httpRequest<StorageItem[]>("/api/storage", { method: "GET" }),
  create: (payload: Omit<StorageItem, "no"> & { no?: number }) =>
    httpRequest<StorageItem>("/api/storage", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<StorageItem>) =>
    httpRequest<StorageItem>(
      `/api/storage/${encodeURIComponent(String(id))}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  remove: (id: number | string) =>
    httpRequest<StorageItem>(
      `/api/storage/${encodeURIComponent(String(id))}`,
      {
        method: "DELETE",
      }
    ),
};

export const staffApi = {
  list: () => httpRequest<StaffItem[]>("/api/staff", { method: "GET" }),
  create: (payload: Omit<StaffItem, "no"> & { no?: number }) =>
    httpRequest<StaffItem>("/api/staff", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<StaffItem>) =>
    httpRequest<StaffItem>(`/api/staff/${encodeURIComponent(String(id))}`, {
      method: "PUT",
      body: JSON.stringify(payload),
    }),
  remove: (id: number | string) =>
    httpRequest<StaffItem>(`/api/staff/${encodeURIComponent(String(id))}`, {
      method: "DELETE",
    }),
};

export const suppliersApi = {
  list: () => httpRequest<SupplierItem[]>("/api/suppliers", { method: "GET" }),
  create: (payload: Omit<SupplierItem, "no"> & { no?: number }) =>
    httpRequest<SupplierItem>("/api/suppliers", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  update: (id: number | string, payload: Partial<SupplierItem>) =>
    httpRequest<SupplierItem>(
      `/api/suppliers/${encodeURIComponent(String(id))}`,
      {
        method: "PUT",
        body: JSON.stringify(payload),
      }
    ),
  remove: (id: number | string) =>
    httpRequest<SupplierItem>(
      `/api/suppliers/${encodeURIComponent(String(id))}`,
      {
        method: "DELETE",
      }
    ),
};

export const dashboardApi = {
  getSummary: () =>
    httpRequest<DashboardSummary>("/api/dashboard", { method: "GET" }),
};

export const reportsApi = {
  get: () => httpRequest<ReportsData>("/api/reports", { method: "GET" }),
};

export const notificationsApi = {
  get: () =>
    httpRequest<NotificationsResponse>("/api/notifications", { method: "GET" }),
};

export const incomingApi = {
  list: () =>
    httpRequest<IncomingResponse>("/api/incoming", { method: "GET" }),
  updateTag: (id: number, tags: number) =>
    httpRequest<IncomingTagItem>(`/api/incoming/tags/${id}`, {
      method: "PUT",
      body: JSON.stringify({ tags }),
    }),
  receive: (payload: ReceiveIncomingPayload) =>
    httpRequest<ReceiveIncomingResponse>("/api/incoming/receive", {
      method: "POST",
      body: JSON.stringify(payload),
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
