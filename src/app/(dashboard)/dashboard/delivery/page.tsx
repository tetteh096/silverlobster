"use client";

import React, { useEffect, useState } from "react";
import type {
  BranchOption,
  CheckStatus,
  DeliveryStatusReport,
  DeliveryVerdict,
} from "@/lib/delivery-status";

const verdictStyle: Record<DeliveryVerdict, { box: string; dot: string; label: string }> = {
  working: { box: "border-green-200 bg-green-50 text-green-900", dot: "bg-green-500", label: "Working" },
  "at-risk": { box: "border-amber-200 bg-amber-50 text-amber-900", dot: "bg-amber-500", label: "Needs attention" },
  "not-working": { box: "border-red-200 bg-red-50 text-red-900", dot: "bg-red-500", label: "Not working" },
};

const statusStyle: Record<CheckStatus, { badge: string; label: string; icon: string }> = {
  pass: { badge: "bg-green-100 text-green-800", label: "OK", icon: "✓" },
  warn: { badge: "bg-amber-100 text-amber-800", label: "Warning", icon: "!" },
  fail: { badge: "bg-red-100 text-red-800", label: "Problem", icon: "✕" },
  info: { badge: "bg-gray-100 text-gray-700", label: "Info", icon: "i" },
};

// Problems first, then warnings, info, passes.
const statusOrder: Record<CheckStatus, number> = { fail: 0, warn: 1, info: 2, pass: 3 };

export default function DeliveryStatusPage() {
  const [branches, setBranches] = useState<BranchOption[]>([]);
  const [branchesError, setBranchesError] = useState<string | null>(null);
  const [storeID, setStoreID] = useState("");
  const [report, setReport] = useState<DeliveryStatusReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/admin/delivery-status");
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to load branches");
        setBranches(data.branches || []);
      } catch (e: any) {
        setBranchesError(e.message || "Failed to load branches");
      }
    })();
  }, []);

  const runCheck = async (id: string) => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/delivery-status?storeID=${encodeURIComponent(id)}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Check failed");
      setReport(data.report);
    } catch (e: any) {
      setError(e.message || "Check failed");
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const onSelect = (id: string) => {
    setStoreID(id);
    setReport(null);
    runCheck(id);
  };

  const sortedChecks = report ? [...report.checks].sort((a, b) => statusOrder[a.status] - statusOrder[b.status]) : [];
  const fixes = sortedChecks.filter((c) => c.fix && (c.status === "fail" || c.status === "warn"));

  return (
    <>
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Delivery status</h1>
        <p className="mt-1 text-gray-500">
          Pick a branch to see whether delivery works on the website, what’s missing, and what to change in SmartSale.
        </p>
      </div>

      <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gray-200 bg-white p-4 shadow-sm sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="branch" className="mb-1 block text-sm font-medium text-gray-700">
            Branch
          </label>
          <select
            id="branch"
            value={storeID}
            onChange={(e) => onSelect(e.target.value)}
            className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2.5 text-gray-800 focus:border-gray-400 focus:outline-none focus:ring-1 focus:ring-gray-400"
          >
            <option value="">{branches.length ? "Select a branch…" : branchesError ? "Couldn’t load branches" : "Loading branches…"}</option>
            {branches.map((b) => (
              <option key={b.id} value={b.id}>
                {b.name}
                {b.visible ? "" : " (hidden from site)"}
              </option>
            ))}
          </select>
        </div>
        <button
          type="button"
          onClick={() => runCheck(storeID)}
          disabled={!storeID || loading}
          className="rounded-lg px-5 py-2.5 text-sm font-semibold disabled:opacity-50"
          style={{ backgroundColor: "var(--gold-crayola)", color: "var(--black)" }}
        >
          {loading ? "Checking…" : "Check again"}
        </button>
      </div>

      {branchesError && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{branchesError}</div>}
      {error && <div className="mb-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">{error}</div>}

      {loading && !report && (
        <div className="rounded-2xl border border-gray-200 bg-white p-8 text-center text-gray-500">Reading live data from SmartSale…</div>
      )}

      {!storeID && !loading && (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-8 text-center text-gray-500">
          Select a branch above to run the check.
        </div>
      )}

      {report && (
        <div className={`space-y-6 ${loading ? "opacity-60" : ""}`}>
          {/* Verdict */}
          <div className={`rounded-2xl border p-5 ${verdictStyle[report.verdict].box}`}>
            <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wide">
              <span className={`h-2.5 w-2.5 rounded-full ${verdictStyle[report.verdict].dot}`} />
              {verdictStyle[report.verdict].label}
            </div>
            <p className="mt-1 text-xl font-semibold">{report.headline}</p>
            <p className="mt-1 text-sm opacity-80">
              {report.branchName} · checked {new Date(report.checkedAt).toLocaleTimeString()}
              {report.mode === "map" && " · fee by distance (map)"}
              {report.mode === "fixed" && " · flat fee (typed address)"}
            </p>
          </div>

          {/* What to do */}
          {fixes.length > 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h2 className="mb-3 text-lg font-semibold text-gray-800">What to do in SmartSale</h2>
              <ol className="list-decimal space-y-2 pl-5 text-gray-800">
                {fixes.map((c) => (
                  <li key={c.id}>
                    <span className="font-medium">{c.title}:</span> {c.fix}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* All checks */}
          <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
            <h2 className="border-b border-gray-100 p-4 text-lg font-semibold text-gray-800">Checks</h2>
            <ul className="divide-y divide-gray-100">
              {sortedChecks.map((c) => (
                <li key={c.id} className="flex gap-3 px-4 py-3">
                  <span
                    className={`mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full text-xs font-bold ${statusStyle[c.status].badge}`}
                    title={statusStyle[c.status].label}
                  >
                    {statusStyle[c.status].icon}
                  </span>
                  <div className="min-w-0">
                    <p className="font-medium text-gray-800">{c.title}</p>
                    <p className="text-sm text-gray-600">{c.detail}</p>
                    {c.fix && c.status === "info" && <p className="mt-1 text-sm text-gray-500">{c.fix}</p>}
                  </div>
                </li>
              ))}
            </ul>
          </div>

          {/* Raw DELIVERY items */}
          {report.deliveryItems.length > 0 && (
            <div className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
              <h2 className="border-b border-gray-100 p-4 text-lg font-semibold text-gray-800">DELIVERY items in SmartSale</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-gray-50 text-xs uppercase text-gray-500">
                    <tr>
                      <th className="px-4 py-2">Item ID</th>
                      <th className="px-4 py-2">Bin</th>
                      <th className="px-4 py-2">Category</th>
                      <th className="px-4 py-2 text-right">Qty</th>
                      <th className="px-4 py-2 text-right">Price</th>
                      <th className="px-4 py-2 text-right">Cost per km</th>
                      <th className="px-4 py-2">Used by site</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {report.deliveryItems.map((d) => (
                      <tr key={`${d.bin}-${d.id}`} className={d.usedBySite ? "bg-green-50/50" : ""}>
                        <td className="px-4 py-2 font-mono">{d.id}</td>
                        <td className="px-4 py-2">{d.bin}</td>
                        <td className="px-4 py-2">{d.category}</td>
                        <td className={`px-4 py-2 text-right font-medium ${d.qty <= 0 ? "text-red-600" : ""}`}>{d.qty}</td>
                        <td className="px-4 py-2 text-right">{d.price.toFixed(2)}</td>
                        <td className="px-4 py-2 text-right">{d.costPerKm === null ? "—" : d.costPerKm.toFixed(2)}</td>
                        <td className="px-4 py-2">{d.usedBySite ? "Yes" : "No"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}
    </>
  );
}
