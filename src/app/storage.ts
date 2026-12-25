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
