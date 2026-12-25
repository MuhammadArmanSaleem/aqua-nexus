export type StoredRequest = {
  id: string;
  kind: "complaint" | "tanker";
  title: string;
  area: string;
  status: string;
  createdAt: string;
  description?: string;
  urgency?: string;
  quantity?: string;
  reason?: string;
  deliveryTime?: string;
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
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) throw new Error("Sign in is required to submit a request.");
    const table = request.kind === "tanker" ? "tanker_requests" : "reports";
    const payload =
      request.kind === "tanker"
        ? {
            id: request.id,
            user_id: auth.user.id,
            area: request.area,
            status: request.status,
            created_at: request.createdAt,
            title: request.title,
            quantity: request.quantity,
            reason: request.reason,
            delivery_time: request.deliveryTime,
          }
        : {
            id: request.id,
            user_id: auth.user.id,
            category: request.title.replace(" report", ""),
            area: request.area,
            status: request.status,
            created_at: request.createdAt,
            description: request.description || "",
            urgency: request.urgency || "Normal",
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
      .select("id, category, area, description, urgency, status, created_at")
      .order("created_at", { ascending: false }),
    supabase
      .from("tanker_requests")
      .select("id, area, quantity, reason, delivery_time, status, created_at")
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
      description: r.description,
      urgency: r.urgency,
      createdAt: r.created_at,
    })),
    ...(tankers.data ?? []).map((r) => ({
      id: r.id,
      kind: "tanker" as const,
      title: "Water tanker request",
      area: r.area,
      status: r.status,
      quantity: r.quantity,
      reason: r.reason,
      deliveryTime: r.delivery_time,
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
