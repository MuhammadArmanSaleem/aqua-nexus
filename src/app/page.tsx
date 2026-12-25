"use client";

import { FormEvent, useEffect, useState } from "react";
import {
  createRequest,
  loadRequests,
  StoredRequest,
  updateRequestStatus,
} from "./storage";
import { supabase } from "../lib/supabase";

type Category =
  "Leakage" | "Flooding" | "Water shortage" | "Contaminated water";
type Screen =
  | "home"
  | "report"
  | "success"
  | "tanker"
  | "tanker-success"
  | "requests"
  | "alerts"
  | "admin"
  | "auth";
const categories: { icon: string; label: Category; help: string }[] = [
  { icon: "💧", label: "Leakage", help: "Broken pipe or leaking water line" },
  { icon: "🌧️", label: "Flooding", help: "Rainwater collected on your street" },
  {
    icon: "🚰",
    label: "Water shortage",
    help: "No or very limited water supply",
  },
  {
    icon: "⚠️",
    label: "Contaminated water",
    help: "Dirty, unsafe or unusual water",
  },
];

const alerts = [
  {
    id: 1,
    title: "Street flooding",
    area: "Korangi Crossing",
    category: "Flooding",
    urgency: "Emergency",
    x: "25%",
    y: "60%",
    color: "bg-red-500",
  },
  {
    id: 2,
    title: "Water line leakage",
    area: "North Nazimabad, Block H",
    category: "Leakage",
    urgency: "Urgent",
    x: "58%",
    y: "28%",
    color: "bg-blue-500",
  },
  {
    id: 3,
    title: "No water supply",
    area: "Gulshan-e-Iqbal, Block 7",
    category: "Water shortage",
    urgency: "Normal",
    x: "70%",
    y: "52%",
    color: "bg-violet-500",
  },
  {
    id: 4,
    title: "Rainwater accumulation",
    area: "Malir Cantt",
    category: "Flooding",
    urgency: "Urgent",
    x: "46%",
    y: "75%",
    color: "bg-amber-500",
  },
];

const adminReports = [
  {
    id: "AN-2148",
    issue: "Street flooding",
    area: "Korangi Crossing",
    priority: "Emergency",
    status: "Team assigned",
    icon: "🌧️",
  },
  {
    id: "AN-3814",
    issue: "Water line leakage",
    area: "North Nazimabad, Block H",
    priority: "Urgent",
    status: "Under review",
    icon: "💧",
  },
  {
    id: "TK-1842",
    issue: "Water tanker request",
    area: "Gulshan-e-Iqbal, Block 7",
    priority: "Normal",
    status: "In progress",
    icon: "🚚",
  },
];

function RequestCard({
  icon,
  title,
  id,
  location,
  status,
  type,
}: {
  icon: string;
  title: string;
  id: string;
  location: string;
  status: string;
  type: string;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex gap-4">
          <span className="grid h-12 w-12 place-items-center rounded-xl bg-blue-50 text-xl">
            {icon}
          </span>
          <div>
            <p className="font-bold">{title}</p>
            <p className="mt-1 text-sm text-slate-500">
              {id} · {location}
            </p>
          </div>
        </div>
        <span className="rounded-full bg-amber-50 px-3 py-1 text-xs font-bold text-amber-700">
          {status}
        </span>
      </div>
      <div className="mt-6 flex items-center gap-2">
        <div className="h-2 flex-1 rounded-full bg-blue-500" />
        <div className="h-2 flex-1 rounded-full bg-blue-500" />
        <div
          className={`h-2 flex-1 rounded-full ${status === "Resolved" ? "bg-emerald-500" : "bg-slate-200"}`}
        />
        <span className="ml-2 text-xs font-semibold text-slate-400">
          {type}
        </span>
      </div>
      <div className="mt-3 flex justify-between text-xs text-slate-400">
        <span>Submitted</span>
        <span>Under review</span>
        <span>Resolved</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [screen, setScreen] = useState<Screen>("home");
  const [category, setCategory] = useState<Category>("Leakage");
  const [area, setArea] = useState("");
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState("Normal");
  const [complaintId, setComplaintId] = useState("");
  const [fileName, setFileName] = useState("");
  const [tankerId, setTankerId] = useState("");
  const [tankerArea, setTankerArea] = useState("");
  const [quantity, setQuantity] = useState("1,000 gallons");
  const [reason, setReason] = useState("No water supply");
  const [deliveryTime, setDeliveryTime] = useState("As soon as possible");
  const [alertFilter, setAlertFilter] = useState("All issues");
  const [selectedAlert, setSelectedAlert] = useState({
    id: 0,
    title: "No report selected",
    area: "Submit a report to see it here",
    category: "No active issue",
    urgency: "Normal",
    x: "50%",
    y: "50%",
    color: "bg-slate-400",
  });
  const [storedRequests, setStoredRequests] = useState<StoredRequest[]>([]);
  const [dataError, setDataError] = useState("");
  const liveAlerts = storedRequests.map((request, index) => ({
    id: index + 1,
    title: request.title,
    area: request.area,
    category:
      request.kind === "tanker"
        ? "Water tanker"
        : request.title.replace(" report", ""),
    urgency: "Normal",
    x: `${24 + ((index * 19) % 58)}%`,
    y: `${25 + ((index * 23) % 55)}%`,
    color: request.kind === "tanker" ? "bg-emerald-500" : "bg-blue-500",
  }));
  const [authUser, setAuthUser] = useState<{
    email?: string;
    role?: string;
  } | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authMode, setAuthMode] = useState<"signin" | "signup">("signin");
  const [statusError, setStatusError] = useState("");

  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    client.auth.getUser().then(async ({ data }) => {
      if (!data.user) return;
      const { data: profile } = await client
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      setAuthUser({ email: data.user.email, role: profile?.role || "citizen" });
      loadRequests()
        .then(setStoredRequests)
        .catch(() => setDataError("Could not load requests right now."));
    });
  }, []);

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!supabase) {
      setAuthError("Add Supabase environment variables first.");
      return;
    }
    const { data, error } =
      authMode === "signup"
        ? await supabase.auth.signUp({ email, password })
        : await supabase.auth.signInWithPassword({ email, password });
    if (error) setAuthError(error.message);
    else if (data.user) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.user.id)
        .maybeSingle();
      setAuthUser({ email: data.user.email, role: profile?.role || "citizen" });
      if (authMode === "signup" && !data.session)
        setAuthError("Account created. Confirm your email, then sign in.");
      else {
        setAuthError("");
        setScreen("home");
      }
    }
  }

  async function signOut() {
    await supabase?.auth.signOut();
    setAuthUser(null);
    setStoredRequests([]);
    setScreen("home");
  }

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = `AN-${Math.floor(1000 + Math.random() * 9000)}`;
    const request = {
      id,
      kind: "complaint" as const,
      title: `${category} report`,
      area,
      status: "Under review",
      createdAt: new Date().toISOString(),
      description,
      urgency,
    };
    createRequest(request)
      .then(() => {
        setStoredRequests((current) => [request, ...current]);
        setComplaintId(id);
        setScreen("success");
      })
      .catch(() =>
        setDataError(
          "Could not save the report. Check your connection and try again.",
        ),
      );
  }

  function submitTanker(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = `TK-${Math.floor(1000 + Math.random() * 9000)}`;
    const request = {
      id,
      kind: "tanker" as const,
      title: "Water tanker request",
      area: tankerArea,
      status: "Submitted",
      createdAt: new Date().toISOString(),
      quantity,
      reason,
      deliveryTime,
    };
    createRequest(request)
      .then(() => {
        setStoredRequests((current) => [request, ...current]);
        setTankerId(id);
        setScreen("tanker-success");
      })
      .catch(() =>
        setDataError(
          "Could not save the tanker request. Check your connection and try again.",
        ),
      );
  }

  if (screen === "report") {
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => setScreen("home")}
            className="mb-8 text-sm font-bold text-blue-700"
          >
            ← Back to AquaNexus
          </button>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-bold text-blue-600">New report</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Tell us what is happening
            </h1>
            <p className="mt-2 text-slate-500">
              Your report will help response teams understand where attention is
              needed.
            </p>
            <form onSubmit={submitReport} className="mt-8 space-y-7">
              {dataError && (
                <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                  {dataError}
                </p>
              )}
              <div>
                <label className="text-sm font-bold">
                  What would you like to report?
                </label>
                <div className="mt-3 grid gap-3 sm:grid-cols-2">
                  {categories.map((item) => (
                    <button
                      type="button"
                      key={item.label}
                      onClick={() => setCategory(item.label)}
                      className={`rounded-2xl border p-4 text-left transition ${category === item.label ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200 hover:border-blue-200"}`}
                    >
                      <span className="text-xl">{item.icon}</span>
                      <p className="mt-3 text-sm font-bold">{item.label}</p>
                      <p className="mt-1 text-xs text-slate-500">{item.help}</p>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="area" className="text-sm font-bold">
                  Where is the problem?
                </label>
                <input
                  id="area"
                  required
                  value={area}
                  onChange={(e) => setArea(e.target.value)}
                  placeholder="e.g. North Nazimabad, Block H"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>
              <div>
                <label htmlFor="description" className="text-sm font-bold">
                  Describe the problem
                </label>
                <textarea
                  id="description"
                  required
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={4}
                  placeholder="Add any useful details for the response team..."
                  className="mt-2 w-full resize-none rounded-xl border border-slate-200 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>
              <div>
                <p className="text-sm font-bold">How urgent is it?</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {["Normal", "Urgent", "Emergency"].map((level) => (
                    <button
                      type="button"
                      key={level}
                      onClick={() => setUrgency(level)}
                      className={`rounded-full px-4 py-2 text-sm font-bold ${urgency === level ? (level === "Emergency" ? "bg-red-600 text-white" : "bg-blue-600 text-white") : "bg-slate-100 text-slate-600"}`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <label htmlFor="photo" className="text-sm font-bold">
                  Add a photo{" "}
                  <span className="font-normal text-slate-400">(optional)</span>
                </label>
                <label
                  htmlFor="photo"
                  className="mt-2 flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 hover:border-blue-400 hover:bg-blue-50"
                >
                  <span className="text-xl">📷</span>
                  {fileName || "Upload a photo of the issue"}
                  <input
                    id="photo"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) =>
                      setFileName(e.target.files?.[0]?.name || "")
                    }
                  />
                </label>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Submit report
              </button>
            </form>
          </div>
        </div>
      </main>
    );
  }

  if (screen === "success")
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f8fc] px-6 text-center text-slate-950">
        <div className="max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-3xl">
            ✓
          </div>
          <p className="mt-6 text-sm font-bold text-emerald-600">
            Report submitted successfully
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Thank you for speaking up.
          </h1>
          <p className="mt-4 leading-7 text-slate-500">
            Your report has been sent to the AquaNexus response queue.
          </p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Complaint ID
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-700">
              {complaintId}
            </p>
            <p className="mt-2 text-sm text-slate-500">
              {category} · {area}
            </p>
          </div>
          <button
            onClick={() => setScreen("home")}
            className="mt-7 w-full rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white"
          >
            Return home
          </button>
        </div>
      </main>
    );

  if (screen === "tanker")
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => setScreen("home")}
            className="mb-8 text-sm font-bold text-blue-700"
          >
            ← Back to AquaNexus
          </button>
          <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm sm:p-10">
            <p className="text-sm font-bold text-blue-600">Water support</p>
            <h1 className="mt-2 text-3xl font-bold tracking-tight">
              Request a water tanker
            </h1>
            <p className="mt-2 text-slate-500">
              Share your location and requirement. We will create a request for
              the response team.
            </p>
            <form onSubmit={submitTanker} className="mt-8 space-y-6">
              {dataError && (
                <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-700">
                  {dataError}
                </p>
              )}
              <div>
                <label htmlFor="tanker-area" className="text-sm font-bold">
                  Delivery location
                </label>
                <input
                  id="tanker-area"
                  required
                  value={tankerArea}
                  onChange={(e) => setTankerArea(e.target.value)}
                  placeholder="e.g. Gulshan-e-Iqbal, Block 7"
                  className="mt-2 w-full rounded-xl border border-slate-200 px-4 py-3 outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
                />
              </div>
              <div>
                <label className="text-sm font-bold">
                  How much water do you need?
                </label>
                <div className="mt-2 grid grid-cols-3 gap-2">
                  {["1,000 gallons", "2,000 gallons", "3,000 gallons"].map(
                    (value) => (
                      <button
                        type="button"
                        key={value}
                        onClick={() => setQuantity(value)}
                        className={`rounded-xl px-3 py-3 text-sm font-bold ${quantity === value ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}
                      >
                        {value}
                      </button>
                    ),
                  )}
                </div>
              </div>
              <div>
                <label htmlFor="reason" className="text-sm font-bold">
                  Reason for request
                </label>
                <select
                  id="reason"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option>No water supply</option>
                  <option>Emergency need</option>
                  <option>Community requirement</option>
                </select>
              </div>
              <div>
                <label htmlFor="delivery-time" className="text-sm font-bold">
                  Preferred delivery time
                </label>
                <select
                  id="delivery-time"
                  value={deliveryTime}
                  onChange={(e) => setDeliveryTime(e.target.value)}
                  className="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none focus:border-blue-500"
                >
                  <option>As soon as possible</option>
                  <option>Today, 2–5 PM</option>
                  <option>Tomorrow morning</option>
                </select>
              </div>
              <button
                type="submit"
                className="w-full rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
              >
                Submit tanker request
              </button>
            </form>
          </div>
        </div>
      </main>
    );

  if (screen === "tanker-success")
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f8fc] px-6 text-center text-slate-950">
        <div className="max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-blue-100 text-3xl">
            🚚
          </div>
          <p className="mt-6 text-sm font-bold text-blue-600">
            Tanker request submitted
          </p>
          <h1 className="mt-2 text-3xl font-bold">
            Your request is in the queue.
          </h1>
          <p className="mt-4 leading-7 text-slate-500">
            A response team can use this request to coordinate water delivery.
          </p>
          <div className="mt-6 rounded-2xl bg-slate-50 p-4">
            <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
              Request ID
            </p>
            <p className="mt-1 text-2xl font-bold text-blue-700">{tankerId}</p>
            <p className="mt-2 text-sm text-slate-500">
              {quantity} · {tankerArea}
            </p>
          </div>
          <button
            onClick={() => setScreen("home")}
            className="mt-7 w-full rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white"
          >
            Return home
          </button>
        </div>
      </main>
    );

  if (
    screen === "admin" &&
    (!authUser || !["admin", "response_team"].includes(authUser.role || ""))
  )
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f8fc] px-6 text-slate-950">
        <div className="rounded-2xl bg-white p-8 text-center shadow-sm">
          <h1 className="text-2xl font-bold">Staff access required</h1>
          <p className="mt-2 text-slate-500">
            Please sign in to open the Response Center.
          </p>
          <button
            onClick={() => setScreen("auth")}
            className="mt-5 rounded-xl bg-[#0d6efd] px-5 py-3 font-bold text-white"
          >
            Sign in
          </button>
        </div>
      </main>
    );

  if (screen === "auth")
    return (
      <main className="grid min-h-screen place-items-center bg-[#f5f8fc] px-6 text-slate-950">
        <form
          onSubmit={signIn}
          className="w-full max-w-md rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm"
        >
          <p className="text-sm font-bold text-blue-600">AquaNexus account</p>
          <h1 className="mt-2 text-3xl font-bold">
            {authMode === "signin"
              ? "Sign in to AquaNexus"
              : "Create your AquaNexus account"}
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Citizens can submit and track requests. Staff accounts can access
            the Response Center.
          </p>
          <input
            required
            type="email"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-8 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
          <input
            required
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-3 w-full rounded-xl border border-slate-200 px-4 py-3"
          />
          {authError && (
            <p className="mt-3 text-sm font-semibold text-red-600">
              {authError}
            </p>
          )}
          <button className="mt-5 w-full rounded-xl bg-[#0d6efd] px-4 py-3 font-bold text-white">
            {authMode === "signin" ? "Sign in" : "Create account"}
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthMode(authMode === "signin" ? "signup" : "signin");
              setAuthError("");
            }}
            className="mt-4 w-full text-sm font-bold text-blue-700"
          >
            {authMode === "signin"
              ? "Create a citizen account"
              : "Already have an account? Sign in"}
          </button>
          <button
            type="button"
            onClick={() => setScreen("home")}
            className="mt-3 w-full text-sm font-bold text-slate-500"
          >
            Return to public app
          </button>
        </form>
      </main>
    );

  if (screen === "admin")
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={() => setScreen("home")}
            className="mb-8 text-sm font-bold text-blue-700"
          >
            ← Back to AquaNexus
          </button>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-blue-600">Response center</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                AquaNexus operations
              </h1>
              <p className="mt-2 text-slate-500">
                Prioritize and respond to Karachi water reports.
              </p>
            </div>
            <span className="rounded-full bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700">
              Demo operations view
            </span>
          </div>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["24", "Total reports", "text-blue-700"],
              ["07", "Open flooding", "text-red-600"],
              ["11", "Leakage reports", "text-amber-600"],
              ["08", "Resolved today", "text-emerald-600"],
            ].map(([value, label, tone]) => (
              <div
                key={label}
                className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
              >
                <p className={`text-3xl font-bold ${tone}`}>{value}</p>
                <p className="mt-2 text-sm font-semibold text-slate-500">
                  {label}
                </p>
              </div>
            ))}
          </div>
          <div className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div>
                <h2 className="font-bold">Recent reports</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Review and update community requests.
                </p>
              </div>
              <button
                onClick={() => setScreen("alerts")}
                className="text-sm font-bold text-blue-700"
              >
                Open alerts map →
              </button>
            </div>
            <div className="divide-y divide-slate-100">
              {storedRequests.map((report) => (
                <div
                  key={report.id}
                  className="flex flex-wrap items-center gap-4 p-5"
                >
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-blue-50 text-xl">
                    {report.kind === "tanker" ? "🚚" : "💧"}
                  </span>
                  <div className="min-w-[180px] flex-1">
                    <p className="font-bold">{report.title}</p>
                    <p className="mt-1 text-sm text-slate-500">
                      {report.id} · {report.area}
                    </p>
                  </div>
                  <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">
                    {report.status}
                  </span>
                  <select
                    defaultValue={report.status}
                    onChange={(event) => {
                      const status = event.target.value;
                      updateRequestStatus(report.id, report.kind, status)
                        .then(() =>
                          setStoredRequests((current) =>
                            current.map((item) =>
                              item.id === report.id
                                ? { ...item, status }
                                : item,
                            ),
                          ),
                        )
                        .catch(() =>
                          setStatusError("Could not update this request."),
                        );
                    }}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-600"
                  >
                    <option>Submitted</option>
                    <option>Under review</option>
                    <option>Team assigned</option>
                    <option>In progress</option>
                    <option>Resolved</option>
                  </select>
                </div>
              ))}
            </div>
            {statusError && (
              <p className="p-4 text-sm font-semibold text-red-600">
                {statusError}
              </p>
            )}
          </div>
        </div>
      </main>
    );

  if (screen === "alerts")
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-7xl">
          <button
            onClick={() => setScreen("home")}
            className="mb-8 text-sm font-bold text-blue-700"
          >
            ← Back to AquaNexus
          </button>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-sm font-bold text-blue-600">Community view</p>
              <h1 className="mt-2 text-3xl font-bold tracking-tight">
                Karachi water alerts
              </h1>
              <p className="mt-2 text-slate-500">
                See reported water and rain problems near the city’s
                communities.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              {["All issues", "Flooding", "Leakage", "Water shortage"].map(
                (filter) => (
                  <button
                    key={filter}
                    onClick={() => setAlertFilter(filter)}
                    className={`rounded-full px-3 py-2 text-xs font-bold ${alertFilter === filter ? "bg-blue-600 text-white" : "bg-white text-slate-600 shadow-sm"}`}
                  >
                    {filter}
                  </button>
                ),
              )}
            </div>
          </div>
          <div className="mt-8 grid gap-5 lg:grid-cols-[1.5fr_0.8fr]">
            <div className="relative min-h-[520px] overflow-hidden rounded-[2rem] border border-slate-200 bg-[#dcecf2] shadow-sm">
              <div
                className="absolute inset-0 opacity-60"
                style={{
                  backgroundImage:
                    "linear-gradient(30deg, transparent 48%, #b8d6df 49%, #b8d6df 50%, transparent 51%), linear-gradient(120deg, transparent 48%, #b8d6df 49%, #b8d6df 50%, transparent 51%)",
                  backgroundSize: "110px 90px",
                }}
              />
              <div className="absolute left-[12%] top-[18%] h-[70%] w-[74%] rotate-[-10deg] rounded-[45%] border-[18px] border-white/70 bg-[#c8e3e9]/70" />
              <p className="absolute left-6 top-6 rounded-full bg-white/90 px-3 py-2 text-xs font-bold text-slate-600 shadow-sm">
                Karachi · {liveAlerts.length} active reports
              </p>
              {liveAlerts
                .filter(
                  (item) =>
                    alertFilter === "All issues" ||
                    item.category === alertFilter,
                )
                .map((item) => (
                  <button
                    key={item.id}
                    onClick={() => setSelectedAlert(item)}
                    style={{ left: item.x, top: item.y }}
                    className="absolute -translate-x-1/2 -translate-y-1/2"
                  >
                    <span
                      className={`grid h-11 w-11 place-items-center rounded-full border-4 border-white ${item.color} text-white shadow-lg transition hover:scale-110`}
                    >
                      !
                    </span>
                  </button>
                ))}
            </div>
            <div className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-sm">
              <p className="text-xs font-bold uppercase tracking-widest text-slate-400">
                Selected alert
              </p>
              <div className="mt-5 flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-xl font-bold">{selectedAlert.title}</h2>
                  <p className="mt-1 text-sm text-slate-500">
                    {selectedAlert.area}
                  </p>
                </div>
                <span
                  className={`rounded-full px-2.5 py-1 text-xs font-bold ${selectedAlert.urgency === "Emergency" ? "bg-red-50 text-red-700" : "bg-amber-50 text-amber-700"}`}
                >
                  {selectedAlert.urgency}
                </span>
              </div>
              <div className="mt-7 space-y-4 border-t border-slate-100 pt-5">
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Issue type
                  </p>
                  <p className="mt-1 font-bold">{selectedAlert.category}</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Reported
                  </p>
                  <p className="mt-1 font-bold">Today, 10:42 AM</p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-400">
                    Current status
                  </p>
                  <p className="mt-1 font-bold text-blue-700">
                    Response team notified
                  </p>
                </div>
              </div>
              <button
                onClick={() => setScreen("report")}
                className="mt-8 w-full rounded-xl bg-[#0d6efd] px-4 py-3 text-sm font-bold text-white"
              >
                Report a similar problem
              </button>
            </div>
          </div>
        </div>
      </main>
    );

  if (screen === "requests")
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <button
            onClick={() => setScreen("home")}
            className="mb-8 text-sm font-bold text-blue-700"
          >
            ← Back to AquaNexus
          </button>
          <p className="text-sm font-bold text-blue-600">Your activity</p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight">
            My requests
          </h1>
          <p className="mt-2 text-slate-500">
            Track your reports and water delivery requests in one place.
          </p>
          <div className="mt-8 space-y-4">
            {storedRequests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
                No requests yet. Submit a report or tanker request to see it
                here.
              </div>
            ) : (
              storedRequests.map((request) => (
                <RequestCard
                  key={request.id}
                  icon={request.kind === "tanker" ? "🚚" : "💧"}
                  title={request.title}
                  id={request.id}
                  location={request.area}
                  status={request.status}
                  type={request.kind === "tanker" ? "Tanker" : "Complaint"}
                />
              ))
            )}
          </div>
        </div>
      </main>
    );

  return (
    <main className="min-h-screen bg-[#f5f8fc] text-slate-950">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-6 lg:px-10">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#0d6efd] text-xl text-white shadow-lg shadow-blue-200">
            💧
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">AquaNexus</p>
            <p className="text-xs font-medium text-slate-500">
              Karachi water & rain support
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setScreen("requests")}
            className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
          >
            My requests
          </button>
          {!authUser && (
            <button
              onClick={() => setScreen("auth")}
              className="rounded-full px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-50"
            >
              Sign in
            </button>
          )}
          {authUser && (
            <button
              onClick={signOut}
              className="rounded-full px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-white"
            >
              Sign out
            </button>
          )}
          <button
            onClick={() => setScreen("alerts")}
            className="hidden rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700 sm:block"
          >
            Alerts map
          </button>
          <button
            onClick={() => setScreen("admin")}
            className="hidden rounded-full px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-white hover:text-blue-700 lg:block"
          >
            Response center
          </button>
        </div>
      </nav>
      <section className="mx-auto max-w-7xl px-6 pb-10 pt-8 lg:px-10 lg:pt-16">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="mb-5 inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-bold text-blue-700">
              <span className="h-2 w-2 rounded-full bg-blue-500" /> Built for
              Karachi communities
            </div>
            <h1 className="max-w-2xl text-5xl font-bold leading-[1.05] tracking-[-0.04em] sm:text-6xl">
              Your water problem deserves to be heard.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-slate-600">
              Report leakages, flooding and water shortages in a few taps.
              Request a tanker when you need one and track your request from
              start to finish.
            </p>
            <button
              onClick={() => setScreen("report")}
              className="mt-8 rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700"
            >
              Report a problem
            </button>
            <button
              onClick={() => setScreen("tanker")}
              className="ml-3 mt-8 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
            >
              Request a tanker
            </button>
            <button
              onClick={() => setScreen("alerts")}
              className="ml-3 mt-8 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
            >
              View alerts map
            </button>
            <button
              onClick={() => setScreen("admin")}
              className="ml-3 mt-8 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-bold text-slate-700 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
            >
              Open response center
            </button>
          </div>
          <div className="relative overflow-hidden rounded-[2rem] bg-[#0d6efd] p-8 text-white shadow-2xl shadow-blue-200 sm:p-10">
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full border-[28px] border-white/10" />
            <div className="relative">
              <p className="text-sm font-semibold text-blue-100">
                Today in Karachi
              </p>
              <p className="mt-2 text-4xl font-bold">
                Help starts with a report.
              </p>
              <div className="mt-10 grid grid-cols-2 gap-3">
                <div className="rounded-2xl bg-white/15 p-4">
                  <p className="text-2xl font-bold">24</p>
                  <p className="mt-1 text-xs text-blue-100">Reports received</p>
                </div>
                <div className="rounded-2xl bg-white/15 p-4">
                  <p className="text-2xl font-bold">08</p>
                  <p className="mt-1 text-xs text-blue-100">Issues resolved</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 pb-16 lg:px-10">
        <p className="text-sm font-bold text-blue-600">How can we help?</p>
        <h2 className="mt-1 text-2xl font-bold tracking-tight">
          Choose what you want to report
        </h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((item) => (
            <button
              key={item.label}
              onClick={() => {
                setCategory(item.label);
                setScreen("report");
              }}
              className="rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-lg"
            >
              <span className="text-xl">{item.icon}</span>
              <h3 className="mt-5 font-bold">{item.label}</h3>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {item.help}
              </p>
              <span className="mt-5 inline-block text-sm font-bold text-blue-600">
                Continue →
              </span>
            </button>
          ))}
        </div>
      </section>
      <section className="border-y border-slate-200 bg-white py-16">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
            <div>
              <p className="text-sm font-bold text-blue-600">
                Water intelligence
              </p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">
                Turn every report into a clearer picture of Karachi.
              </h2>
              <p className="mt-4 leading-7 text-slate-600">
                AquaNexus groups community reports by location and issue type so
                response teams can see where water problems are growing and act
                with better information.
              </p>
            </div>
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-blue-50 p-5">
                <p className="text-3xl font-bold text-blue-700">Live</p>
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  Community reports
                </p>
              </div>
              <div className="rounded-2xl bg-emerald-50 p-5">
                <p className="text-3xl font-bold text-emerald-700">1 view</p>
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  For response teams
                </p>
              </div>
              <div className="rounded-2xl bg-amber-50 p-5">
                <p className="text-3xl font-bold text-amber-700">100%</p>
                <p className="mt-2 text-sm font-semibold text-slate-600">
                  Traceable requests
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="mx-auto max-w-7xl px-6 py-16 lg:px-10">
        <div className="text-center">
          <p className="text-sm font-bold text-blue-600">How it works</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            From a local problem to a coordinated response.
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">
              1
            </span>
            <h3 className="mt-5 font-bold">Report the issue</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Share the category, location, urgency and details of the water
              problem.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">
              2
            </span>
            <h3 className="mt-5 font-bold">Track your request</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Use your account to follow the request status from submission to
              resolution.
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <span className="grid h-10 w-10 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">
              3
            </span>
            <h3 className="mt-5 font-bold">Coordinate action</h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              Response teams review verified requests, prioritize them and
              update progress.
            </p>
          </div>
        </div>
      </section>
      <footer className="bg-slate-950 py-10 text-slate-300">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-6 sm:flex-row sm:items-center sm:justify-between lg:px-10">
          <div>
            <p className="text-lg font-bold text-white">AquaNexus</p>
            <p className="mt-1 text-sm">Karachi water and rain support</p>
          </div>
          <p className="text-sm">
            Built for communities that deserve a faster response.
          </p>
        </div>
      </footer>
    </main>
  );
}
