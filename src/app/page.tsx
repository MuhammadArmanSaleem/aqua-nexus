"use client";

import { FormEvent, useState } from "react";

import { ReceiptLookup, saveReceipt } from "./receipts";

type Category =
  "Leakage" | "Flooding" | "Water shortage" | "Contaminated water";
type Screen =
  "home" | "report" | "success" | "tanker" | "tanker-success" | "requests";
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

  const [saveError, setSaveError] = useState(false);

  function submitReport(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = saveReceipt("AN", `Under review · ${category} · ${area} · ${urgency}`);
    setSaveError(!id);
    if (!id) return;
    setComplaintId(id);
    setScreen("success");
  }

  function submitTanker(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const id = saveReceipt("TK", `Submitted · ${quantity} · ${tankerArea} · ${deliveryTime}`);
    setSaveError(!id);
    if (!id) return;
    setTankerId(id);
    setScreen("tanker-success");
  }

  if (screen === "report") {
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-3xl">
          <button
            onClick={() => { setSaveError(false); setScreen("home"); }}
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
              {saveError && <p role="alert">Could not save your receipt. Check browser storage and try again.</p>}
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
            onClick={() => { setSaveError(false); setScreen("home"); }}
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
            onClick={() => { setSaveError(false); setScreen("home"); }}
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
              {saveError && <p role="alert">Could not save your receipt. Check browser storage and try again.</p>}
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
            onClick={() => { setSaveError(false); setScreen("home"); }}
            className="mt-7 w-full rounded-xl bg-[#0d6efd] px-5 py-3.5 text-sm font-bold text-white"
          >
            Return home
          </button>
        </div>
      </main>
    );

  if (screen === "requests")
    return (
      <main className="min-h-screen bg-[#f5f8fc] px-6 py-6 text-slate-950 lg:px-10">
        <div className="mx-auto max-w-4xl">
          <button
            onClick={() => { setSaveError(false); setScreen("home"); }}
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
          <ReceiptLookup />
          <div className="mt-8 space-y-4">
            {complaintId ? (
              <RequestCard
                icon="💧"
                title={`${category} report`}
                id={complaintId}
                location={area}
                status="Under review"
                type="Complaint"
              />
            ) : (
              <RequestCard
                icon="🌧️"
                title="Street flooding report"
                id="AN-2148"
                location="Gulshan-e-Iqbal, Block 7"
                status="Team assigned"
                type="Complaint"
              />
            )}
            {tankerId ? (
              <RequestCard
                icon="🚚"
                title="Water tanker request"
                id={tankerId}
                location={tankerArea}
                status="Submitted"
                type="Tanker"
              />
            ) : (
              <RequestCard
                icon="🚚"
                title="Water tanker request"
                id="TK-1842"
                location="North Nazimabad, Block H"
                status="In progress"
                type="Tanker"
              />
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
        <button
          onClick={() => setScreen("requests")}
          className="rounded-full border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm"
        >
          My requests
        </button>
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
    </main>
  );
}
