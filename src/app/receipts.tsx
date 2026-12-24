"use client";

import { useState } from "react";

const prefix = "aqua.receipt.v1.";
export function saveReceipt(kind: "AN" | "TK", summary: string) {
  try {
    const bytes = crypto.getRandomValues(new Uint8Array(5));
    const token = Array.from(bytes, (byte) =>
      byte.toString(16).padStart(2, "0"),
    )
      .join("")
      .toUpperCase();
    const id = kind + "-" + token;
    if (localStorage.getItem(prefix + id) !== null) return null;
    localStorage.setItem(prefix + id, summary);
    return id;
  } catch {
    return null;
  }
}

export function ReceiptLookup() {
  const [result, setResult] = useState("");
  return (
    <form
      className="mt-6 max-w-md"
      onSubmit={(event) => {
        event.preventDefault();
        const id = String(new FormData(event.currentTarget).get("receipt"))
          .trim()
          .toUpperCase();
        try {
          const summary = localStorage.getItem(prefix + id);
          setResult(
            summary
              ? id + " · " + summary
              : "No matching receipt in this browser.",
          );
        } catch {
          setResult(
            "Browser storage is unavailable. Enable it to look up receipts.",
          );
        }
      }}
    >
      <label className="block text-sm font-bold" htmlFor="receipt">
        Find a report or tanker request
      </label>
      <div className="flex gap-2 mt-2">
        <input
          id="receipt"
          name="receipt"
          required
          placeholder="Enter tracking ID"
          onChange={() => setResult("")}
          className="min-w-0 flex-1 rounded-xl border border-slate-300 p-3"
        />
        <button className="rounded-xl bg-slate-900 px-4 text-white">
          Find ID
        </button>
      </div>
      <p role="status" className="break-words text-sm font-bold text-blue-700">
        {result}
      </p>
      <p className="mt-2 text-xs text-slate-600">
        Demo receipts stay in this browser. No real dispatch or live updates.
      </p>
    </form>
  );
}
