export type StoredRequest = {
  id: string;
  kind: "complaint" | "tanker";
  title: string;
  area: string;
  status: string;
  createdAt: string;
};

const KEY = "aquanexus.requests.v1";

export function readRequests(): StoredRequest[] {
  try {
    const value = localStorage.getItem(KEY);
    return value ? (JSON.parse(value) as StoredRequest[]) : [];
  } catch {
    return [];
  }
}

export function saveRequest(request: StoredRequest) {
  try {
    localStorage.setItem(KEY, JSON.stringify([request, ...readRequests()]));
  } catch {
    // The demo remains usable even when browser storage is unavailable.
  }
}
import { supabase } from "../lib/supabase";

export async function createRequest(request: StoredRequest) {
  if (supabase) {
    const table = request.kind === "tanker" ? "tanker_requests" : "reports";
    const payload =
      request.kind === "tanker"
        ? {
            id: request.id,
            area: request.area,
            status: request.status,
            created_at: request.createdAt,
            title: request.title,
          }
        : {
            id: request.id,
            category: request.title.replace(" report", ""),
            area: request.area,
            status: request.status,
            created_at: request.createdAt,
            description: "",
          };
    const { error } = await supabase
      .from(table)
      .insert(payload as unknown as Record<string, string>);
    if (error) throw error;
  }
  saveRequest(request);
}

export async function loadRequests() {
  if (!supabase) return readRequests();
  const [reports, tankers] = await Promise.all([
    supabase
      .from("reports")
      .select("id, category, area, status, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("tanker_requests")
      .select("id, area, status, created_at")
      .order("created_at", { ascending: false }),
  ]);
  if (reports.error || tankers.error) throw reports.error || tankers.error;
  return [
    ...(reports.data ?? []).map((r) => ({
      id: r.id,
      kind: "complaint" as const,
      title: `${r.category} report`,
      area: r.area,
      status: r.status,
      createdAt: r.created_at,
    })),
    ...(tankers.data ?? []).map((r) => ({
      id: r.id,
      kind: "tanker" as const,
      title: "Water tanker request",
      area: r.area,
      status: r.status,
      createdAt: r.created_at,
    })),
  ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function updateRequestStatus(
  id: string,
  kind: StoredRequest["kind"],
  status: string,
) {
  if (supabase) {
    const table = kind === "tanker" ? "tanker_requests" : "reports";
    const { error } = await supabase
      .from(table)
      .update({ status })
      .eq("id", id);
    if (error) throw error;
  }
  const updated = readRequests().map((request) =>
    request.id === id ? { ...request, status } : request,
  );
  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {
    /* storage is optional */
  }
}
