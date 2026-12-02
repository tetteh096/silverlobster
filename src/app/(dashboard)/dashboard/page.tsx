"use client";

import React, { useState, useEffect } from "react";
import type { TransactionDocument } from "@/types/order";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<TransactionDocument[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'posted' | 'paid_not_posted' | 'pending_payment' | 'failed'>('all');
  const [orderTypeFilter, setOrderTypeFilter] = useState<'all' | 'delivery' | 'pickup' | 'dine-in'>('all');
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<TransactionDocument | null>(null);
  const [posting, setPosting] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [confirmingPending, setConfirmingPending] = useState<TransactionDocument | null>(null);
  const [manualRef, setManualRef] = useState("");
  const [manualReason, setManualReason] = useState<string>("payment_confirmed_dashboard");
  const [manualPosting, setManualPosting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [searchRef, setSearchRef] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [runningCron, setRunningCron] = useState(false);
  // Server-side pagination: the API returns one page plus totals.
  const [total, setTotal] = useState(0);
  const [counts, setCounts] = useState({ total: 0, posted: 0, unposted: 0, pending: 0 });
  const [debouncedSearch, setDebouncedSearch] = useState("");

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(searchRef.trim()), 350);
    return () => clearTimeout(t);
  }, [searchRef]);

  /** Query string for the current filters (page/pageSize overridable, e.g. for CSV export). */
  const buildQuery = (overrides: Record<string, string> = {}) => {
    const params = new URLSearchParams({
      page: String(page),
      pageSize: String(pageSize),
      status: statusFilter,
      ...overrides,
    });
    if (orderTypeFilter !== "all") params.set("type", orderTypeFilter);
    if (debouncedSearch) params.set("q", debouncedSearch);
    if (dateFrom) params.set("from", dateFrom);
    if (dateTo) params.set("to", dateTo);
    return params.toString();
  };

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      // Only the current page is loaded; filtering and counting happen in MongoDB.
      const res = await fetch(`/api/transactions?${buildQuery()}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      setTransactions(data.transactions || []);
      setTotal(data.total || 0);
      if (data.counts) setCounts(data.counts);
    } catch (e: any) {
      setError(e.message || "Failed to load transactions");
      setTransactions([]);
      setTotal(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, statusFilter, orderTypeFilter, debouncedSearch, dateFrom, dateTo]);

  // New search text → back to page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  // Esc closes the details panel / confirm dialog.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (confirmingPending && !manualPosting) setConfirmingPending(null);
      else setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [confirmingPending, manualPosting]);

  const handleTriggerCron = async () => {
    setRunningCron(true);
    setError(null);
    try {
      const res = await fetch("/api/admin/recover-payments", { method: "POST" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to trigger recovery cron");
      alert("Recovery cron triggered successfully!");
      fetchTransactions();
    } catch (e: any) {
      setError(e.message || "Failed to trigger recovery cron");
    } finally {
      setRunningCron(false);
    }
  };

  const handlePostToFirebase = async (tx: TransactionDocument) => {
    const transactionId = getTxId(tx);
    setPosting(transactionId);
    try {
      const res = await fetch("/api/transactions/post-to-firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // Send the _id: paymentReference is not unique, so looking up by it can hit the wrong order.
        body: JSON.stringify({ transactionId, paymentReference: tx.paymentReference }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Post failed");
      setSelected(null);
      fetchTransactions();
    } catch (e: any) {
      alert(e.message || "Failed to post to Firebase");
    } finally {
      setPosting(null);
    }
  };

  const handleManualConfirmAndPost = async () => {
    if (!confirmingPending) return;
    const transactionId = getTxId(confirmingPending);
    const paymentReference = manualRef.trim();
    if (!paymentReference || paymentReference.length < 5) {
      alert("Enter the full Paystack transaction/reference ID from Paystack.");
      return;
    }
    setManualPosting(true);
    try {
      const res = await fetch("/api/transactions/manual-confirm-and-post", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId,
          paymentReference,
          reason: manualReason,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Confirm and post failed");
      setConfirmingPending(null);
      setManualRef("");
      setManualReason("payment_confirmed_dashboard");
      setSelected(null);
      fetchTransactions();
    } catch (e: any) {
      alert(e.message || "Failed to confirm and post");
    } finally {
      setManualPosting(false);
    }
  };

  const handleManualConfirmOnly = async () => {
    if (!confirmingPending) return;
    const transactionId = getTxId(confirmingPending);
    const paymentReference = manualRef.trim();
    if (!paymentReference || paymentReference.length < 5) {
      alert("Enter the full Paystack transaction/reference ID from Paystack.");
      return;
    }
    setManualPosting(true);
    try {
      const res = await fetch("/api/transactions/manual-confirm-only", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transactionId,
          paymentReference,
          reason: manualReason,
        }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Confirm failed");
      setConfirmingPending(null);
      setManualRef("");
      setManualReason("payment_confirmed_dashboard");
      setSelected(null);
      fetchTransactions();
    } catch (e: any) {
      alert(e.message || "Failed to confirm payment");
    } finally {
      setManualPosting(false);
    }
  };

  const handleDelete = async (tx: TransactionDocument) => {
    const id = typeof (tx as any)._id === "string" ? (tx as any)._id : (tx as any)._id?.toString?.();
    if (!id) return;
    if (!confirm("Delete this transaction? This cannot be undone.")) return;
    setDeleting(id);
    try {
      const res = await fetch(`/api/transactions?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Delete failed");
      setSelected(null);
      fetchTransactions();
    } catch (e: any) {
      alert(e.message || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  const formatDate = (iso: string) => {
    try {
      const d = new Date(iso);
      return d.toLocaleString("en-GB", { dateStyle: "short", timeStyle: "short" });
    } catch {
      return iso;
    }
  };

  /** Short order name from first item(s) for table display */
  const getOrderName = (tx: TransactionDocument): string => {
    const items = tx.cartItems || [];
    if (items.length === 0) return "—";
    const first = items[0];
    const extras = (first.selectedExtras || []).map((e) => e.name).join(", ");
    const part = `${first.title} × ${first.quantity}${extras ? ` (${extras})` : ""}`;
    if (items.length === 1) return part;
    return `${part} +${items.length - 1} more`;
  };

  const getTxId = (tx: TransactionDocument) =>
    tx._id?.toString?.() ?? (tx as { _id?: string })._id ?? tx.paymentReference;

  /** Friendly branch name from storeID (e.g. sserp_silverlobster2_kccr → Silverlobster2 Kccr) */
  const formatBranchName = (storeID: string): string => {
    if (!storeID) return "—";
    return storeID
      .replace(/sserp_/i, "")
      .replace(/_/g, " ")
      .replace(/\b\w/g, (l) => l.toUpperCase());
  };

  // Filtering and pagination are done by the API; `transactions` is the current page.
  const hasFilters = Boolean(searchRef.trim() || dateFrom || dateTo || statusFilter !== 'all' || orderTypeFilter !== 'all');
  // The stat cards are counted with search + dates + order type (not the status tab)
  const hasCountFilters = Boolean(searchRef.trim() || dateFrom || dateTo || orderTypeFilter !== 'all');
  const totalFiltered = total;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);

  // If the list shrank (e.g. the last row on the last page was deleted), move back to the
  // last real page so we fetch rows instead of showing an empty table.
  useEffect(() => {
    if (page > totalPages) setPage(totalPages);
  }, [page, totalPages]);
  const start = (currentPage - 1) * pageSize;
  const paginated = transactions;

  const goToPage = (p: number) => setPage(Math.max(1, Math.min(p, totalPages)));

  /** Escape a CSV cell (wrap in quotes if contains comma or newline) */
  const csvCell = (v: string | number): string => {
    const s = String(v ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const handleExportCSV = async () => {
    // Export every row matching the current filters (up to 5000), not just this page.
    let filtered: TransactionDocument[] = [];
    try {
      const res = await fetch(`/api/transactions?${buildQuery({ page: "1", pageSize: "5000" })}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Export failed");
      filtered = data.transactions || [];
    } catch (e: any) {
      alert(e.message || "Failed to export");
      return;
    }
    const headers = [
      "#",
      "Branch",
      "Date",
      "Order",
      "Customer",
      "Phone",
      "Email",
      "Location",
      "Order type",
      "Amount (GHC)",
      "Status",
      "Transaction ID",
      "Paystack reference",
    ];
    const rows = filtered.map((tx, idx) => {
      const status = tx.firebase_posted
        ? "Posted"
        : tx.status === "pending_payment"
          ? "Pending payment"
          : tx.status === "cancelled"
            ? "Cancelled"
            : "Failed to post";
      return [
        idx + 1,
        formatBranchName(tx.storeID || ""),
        formatDate(tx.createdAt),
        getOrderName(tx),
        tx.formData?.customerName || "",
        tx.formData?.phone || "",
        tx.formData?.email || "",
        tx.formData?.location || "",
        tx.formData?.orderType || "",
        typeof tx.paymentAmount === "number" ? tx.paymentAmount.toFixed(2) : tx.paymentAmount,
        status,
        getTxId(tx),
        tx.paymentReference,
      ].map(csvCell);
    });
    const csv = [headers.map(csvCell).join(","), ...rows.map((r) => r.join(","))].join("\r\n");
    const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    const datePart =
      dateFrom && dateTo ? `_${dateFrom}_to_${dateTo}` : dateFrom ? `_from_${dateFrom}` : dateTo ? `_to_${dateTo}` : "";
    a.download = `transactions${datePart}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  /** Page numbers with ellipses, e.g. 1 2 3 … 25 */
  const pageNumbers = (): (number | "…")[] => {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1);
    const pages: (number | "…")[] = [1];
    const from = Math.max(2, currentPage - 1);
    const to = Math.min(totalPages - 1, currentPage + 1);
    if (from > 2) pages.push("…");
    for (let p = from; p <= to; p++) pages.push(p);
    if (to < totalPages - 1) pages.push("…");
    pages.push(totalPages);
    return pages;
  };

  const BRANCH_DOTS = ["#16a34a", "#2563eb", "#d97706", "#db2777", "#7c3aed", "#0891b2"];
  const branchDot = (storeID: string) => {
    let h = 0;
    for (const ch of storeID || "") h = (h * 31 + ch.charCodeAt(0)) >>> 0;
    return BRANCH_DOTS[h % BRANCH_DOTS.length];
  };
  const shortBranch = (storeID: string) =>
    formatBranchName(storeID).replace(/^Silverlobster2\s*/i, "") || formatBranchName(storeID);

  const fmtDay = (iso: string) =>
    new Date(iso).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
  const fmtTime = (iso: string) =>
    new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
  const fmtMoney = (v: unknown) =>
    typeof v === "number"
      ? v.toLocaleString("en-GB", { minimumFractionDigits: 2, maximumFractionDigits: 2 })
      : String(v ?? "—");

  const pct = (n: number) => (counts.total ? Math.round((n / counts.total) * 1000) / 10 : 0);

  const clearFilters = () => {
    setSearchRef("");
    setDateFrom("");
    setDateTo("");
    setStatusFilter("all");
    setOrderTypeFilter("all");
    setPage(1);
  };

  /** YYYY-MM-DD in local time */
  const ymd = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const DATE_PRESETS = [
    { label: "Today", days: 0 },
    { label: "7 days", days: 6 },
    { label: "30 days", days: 29 },
  ];
  const presetActive = (days: number) => {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - days);
    return dateFrom === ymd(from) && dateTo === ymd(today);
  };
  const applyPreset = (days: number) => {
    const today = new Date();
    const from = new Date();
    from.setDate(today.getDate() - days);
    setDateFrom(ymd(from));
    setDateTo(ymd(today));
    setPage(1);
  };

  const STATUS_TABS: { key: typeof statusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: counts.total },
    { key: "posted", label: "Posted", count: counts.posted },
    { key: "paid_not_posted", label: "Unposted", count: counts.unposted },
    { key: "pending_payment", label: "Pending payment", count: counts.pending },
  ];

  const inputCls =
    "h-9 rounded-lg border border-gray-200 bg-white px-3 text-sm text-gray-800 placeholder-gray-400 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/20";

  return (
    <>
      {/* PAGE HEADER */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-gray-900">Transactions</h1>
          <p className="mt-1 text-sm text-gray-500">Search, filter and manage all incoming orders.</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={fetchTransactions}
            disabled={loading}
            title="Refresh"
            aria-label="Refresh"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-gray-200 bg-white text-gray-600 hover:bg-gray-50 disabled:opacity-50"
          >
            <svg className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
          </button>
          <button
            type="button"
            onClick={handleTriggerCron}
            disabled={runningCron}
            title="Ask Paystack about pending orders now"
            className="inline-flex h-9 items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            {runningCron ? (
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700" />
            ) : (
              <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            )}
            {runningCron ? "Running…" : "Run recovery"}
          </button>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={totalFiltered === 0}
            className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#16a34a] px-3 text-sm font-medium text-white hover:bg-[#15803d] disabled:opacity-50"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
            Export CSV
          </button>
        </div>
      </div>

      {/* STATS */}
      <div className="mb-6 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-gray-200 bg-gray-100 lg:grid-cols-4">
        {[
          { label: "Total orders", value: counts.total, note: hasCountFilters ? "matching filters" : "all time", tone: "neutral" },
          { label: "Posted to SmartSale", value: counts.posted, note: `${pct(counts.posted)}% of orders`, tone: "good" },
          {
            label: "Needs attention",
            value: counts.unposted,
            note: counts.unposted ? "paid but not posted" : "nothing stuck",
            tone: counts.unposted ? "bad" : "good",
          },
          { label: "Pending payment", value: counts.pending, note: "unpaid or abandoned", tone: "warn" },
        ].map((s) => (
          <div key={s.label} className="bg-white p-5">
            <p className="text-xs font-medium text-gray-500">{s.label}</p>
            <p className={`mt-2 text-2xl font-semibold tabular-nums ${s.tone === "bad" ? "text-red-600" : "text-gray-900"}`}>
              {s.value.toLocaleString()}
            </p>
            <span
              className={`mt-2 inline-flex items-center rounded-md px-1.5 py-0.5 text-[11px] font-medium ${
                s.tone === "good"
                  ? "bg-green-50 text-green-700"
                  : s.tone === "bad"
                  ? "bg-red-50 text-red-700"
                  : s.tone === "warn"
                  ? "bg-amber-50 text-amber-700"
                  : "bg-gray-100 text-gray-600"
              }`}
            >
              {s.note}
            </span>
          </div>
        ))}
      </div>

      {error && (
        <div className="mb-4 flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          <svg className="h-4 w-4 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" /></svg>
          {error}
        </div>
      )}

      {/* TABLE CARD */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        {/* Toolbar: status tabs + search + dates */}
        <div className="flex flex-col gap-3 border-b border-gray-100 p-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-1 rounded-lg bg-gray-100 p-1">
            {STATUS_TABS.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => { setStatusFilter(t.key); setPage(1); }}
                className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
                  statusFilter === t.key ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-800"
                }`}
              >
                {t.label}
                <span
                  className={`rounded px-1.5 text-[11px] tabular-nums ${
                    t.key === "paid_not_posted" && t.count > 0 ? "bg-red-100 text-red-700" : "bg-gray-200/70 text-gray-600"
                  }`}
                >
                  {t.count.toLocaleString()}
                </span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={orderTypeFilter}
              onChange={(e) => { setOrderTypeFilter(e.target.value as typeof orderTypeFilter); setPage(1); }}
              className={`${inputCls} ${orderTypeFilter !== "all" ? "border-[#16a34a] text-[#16a34a]" : ""}`}
              aria-label="Order type"
            >
              <option value="all">All order types</option>
              <option value="delivery">Delivery</option>
              <option value="pickup">Pickup</option>
              <option value="dine-in">Dine-in</option>
            </select>
            <div className="relative">
              <svg className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" strokeWidth={2} /><path d="M20 20l-3.5-3.5" strokeLinecap="round" strokeWidth={2} /></svg>
              <input
                type="text"
                value={searchRef}
                onChange={(e) => setSearchRef(e.target.value)}
                placeholder="Search ref, branch, customer, phone…"
                className={`${inputCls} w-64 pl-8`}
              />
            </div>
            <div className="flex items-center gap-1 rounded-lg border border-gray-200 p-0.5">
              {DATE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() => applyPreset(p.days)}
                  className={`h-8 rounded-md px-2.5 text-sm font-medium transition-colors ${
                    presetActive(p.days) ? "bg-[#16a34a] text-white" : "text-gray-600 hover:bg-gray-50"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            <div className="flex items-center gap-1">
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
                className={inputCls}
                aria-label="From date"
              />
              <span className="text-gray-400">–</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
                className={inputCls}
                aria-label="To date"
              />
            </div>
            {hasFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="h-9 rounded-lg px-2 text-sm font-medium text-gray-500 hover:text-gray-900"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50/70 text-left text-xs text-gray-500">
                <th className="w-12 px-4 py-2.5 font-medium">#</th>
                <th className="px-4 py-2.5 font-medium">Order</th>
                <th className="px-4 py-2.5 font-medium">Branch</th>
                <th className="px-4 py-2.5 font-medium">Customer</th>
                <th className="px-4 py-2.5 font-medium">Date</th>
                <th className="px-4 py-2.5 text-right font-medium">Amount</th>
                <th className="px-4 py-2.5 font-medium">Status</th>
                <th className="w-12 px-4 py-2.5" />
              </tr>
            </thead>
            <tbody className={loading && transactions.length > 0 ? "opacity-50 transition-opacity" : ""}>
              {loading && transactions.length === 0 ? (
                Array.from({ length: Math.min(pageSize, 8) }).map((_, i) => (
                  <tr key={i} className="border-b border-gray-50">
                    {Array.from({ length: 8 }).map((__, j) => (
                      <td key={j} className="px-4 py-4">
                        <div className="h-3.5 animate-pulse rounded bg-gray-100" style={{ width: j === 1 ? "70%" : "55%" }} />
                      </td>
                    ))}
                  </tr>
                ))
              ) : transactions.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-16 text-center">
                    <p className="font-medium text-gray-700">{hasFilters ? "No orders match your filters" : "No transactions yet"}</p>
                    {hasFilters && (
                      <button type="button" onClick={clearFilters} className="mt-3 text-sm font-medium text-[#16a34a] hover:underline">
                        Clear filters
                      </button>
                    )}
                  </td>
                </tr>
              ) : (
                paginated.map((tx, idx) => {
                  const txId = getTxId(tx);
                  const rowNum = start + idx + 1;
                  const isPosted = !!tx.firebase_posted;
                  const isPending = tx.status === "pending_payment";
                  const isCancelled = tx.status === "cancelled";
                  const itemCount = (tx.cartItems || []).reduce((n, it) => n + (it.quantity || 0), 0);
                  return (
                    <tr
                      key={txId}
                      onClick={() => setSelected(tx)}
                      className={`cursor-pointer border-b border-gray-50 transition-colors hover:bg-gray-50 ${
                        !isPosted && !isPending && !isCancelled ? "bg-red-50/40" : ""
                      }`}
                    >
                      <td className="px-4 py-3 text-xs tabular-nums text-gray-400">{rowNum}</td>
                      <td className="max-w-[300px] px-4 py-3">
                        <p className="truncate font-medium text-gray-900" title={getOrderName(tx)}>{getOrderName(tx)}</p>
                        <p className="mt-0.5 text-xs capitalize text-gray-400">
                          {itemCount} item{itemCount === 1 ? "" : "s"}
                          {tx.formData?.orderType ? ` · ${tx.formData.orderType}` : ""}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <span className="inline-flex items-center gap-1.5 text-gray-700" title={formatBranchName(tx.storeID || "")}>
                          <span className="h-2 w-2 rounded-full" style={{ backgroundColor: branchDot(tx.storeID || "") }} />
                          {shortBranch(tx.storeID || "")}
                        </span>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-800">{tx.formData?.customerName || "—"}</p>
                        {tx.formData?.phone && <p className="mt-0.5 text-xs tabular-nums text-gray-400">{tx.formData.phone}</p>}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        <p className="text-gray-700">{fmtDay(tx.createdAt)}</p>
                        <p className="mt-0.5 text-xs tabular-nums text-gray-400">{fmtTime(tx.createdAt)}</p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums text-gray-900">
                        <span className="mr-1 text-xs font-normal text-gray-400">GHC</span>
                        {fmtMoney(tx.paymentAmount)}
                      </td>
                      <td className="whitespace-nowrap px-4 py-3">
                        {isPosted ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-green-500" />Posted
                          </span>
                        ) : isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 text-xs font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Pending payment
                          </span>
                        ) : isCancelled ? (
                          <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-0.5 text-xs font-medium text-gray-600 ring-1 ring-inset ring-gray-500/20">
                            <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />Cancelled
                          </span>
                        ) : (
                          <span
                            className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-0.5 text-xs font-medium text-red-700 ring-1 ring-inset ring-red-600/20"
                            title={tx.firebase_error || "Paid but not posted to SmartSale"}
                          >
                            <span className="h-1.5 w-1.5 rounded-full bg-red-500" />Unposted
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right" onClick={(e) => e.stopPropagation()}>
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === txId ? null : txId)}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                            aria-label="Actions"
                          >
                            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.8" /><circle cx="12" cy="12" r="1.8" /><circle cx="19" cy="12" r="1.8" /></svg>
                          </button>
                          {openMenuId === txId && (
                            <div
                              className="absolute right-0 z-50 mt-1 w-48 overflow-hidden rounded-lg border border-gray-200 bg-white py-1 text-sm shadow-lg"
                              onMouseLeave={() => setOpenMenuId(null)}
                            >
                              <button
                                type="button"
                                onClick={() => { setSelected(tx); setOpenMenuId(null); }}
                                className="block w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                              >
                                View details
                              </button>
                              {tx.status === "paid" && !tx.firebase_posted && (
                                <button
                                  type="button"
                                  onClick={() => { handlePostToFirebase(tx); setOpenMenuId(null); }}
                                  disabled={posting === txId}
                                  className="block w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50 disabled:opacity-50"
                                >
                                  {posting === txId ? "Posting…" : "Post to SmartSale"}
                                </button>
                              )}
                              {isPending && (
                                <button
                                  type="button"
                                  onClick={() => { setConfirmingPending(tx); setManualRef(""); setManualReason("payment_confirmed_dashboard"); setOpenMenuId(null); }}
                                  className="block w-full px-3 py-2 text-left text-gray-700 hover:bg-gray-50"
                                >
                                  Confirm payment…
                                </button>
                              )}
                              <div className="my-1 border-t border-gray-100" />
                              <button
                                type="button"
                                onClick={() => { handleDelete(tx); setOpenMenuId(null); }}
                                disabled={deleting === txId}
                                className="block w-full px-3 py-2 text-left text-red-600 hover:bg-red-50 disabled:opacity-50"
                              >
                                {deleting === txId ? "Deleting…" : "Delete"}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Footer: count, rows per page, numbered pagination */}
        <div className="flex flex-col items-center justify-between gap-3 border-t border-gray-100 px-4 py-3 text-sm sm:flex-row">
          <div className="flex items-center gap-3 text-gray-500">
            <span>
              {totalFiltered === 0 ? 0 : start + 1}–{Math.min(start + pageSize, totalFiltered)} of{" "}
              <span className="font-medium text-gray-800">{totalFiltered.toLocaleString()}</span>
            </span>
            <span className="text-gray-300">|</span>
            <label className="flex items-center gap-2">
              Rows
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="h-8 rounded-md border border-gray-200 bg-white px-2 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </label>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => goToPage(currentPage - 1)}
              disabled={currentPage <= 1}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Previous page"
            >
              ‹
            </button>
            {pageNumbers().map((p, i) =>
              p === "…" ? (
                <span key={`gap-${i}`} className="px-1.5 text-gray-400">…</span>
              ) : (
                <button
                  key={p}
                  type="button"
                  onClick={() => goToPage(p)}
                  aria-current={p === currentPage ? "page" : undefined}
                  className={`inline-flex h-8 min-w-[2rem] items-center justify-center rounded-md px-2 tabular-nums ${
                    p === currentPage
                      ? "bg-[#16a34a] font-medium text-white"
                      : "border border-gray-200 text-gray-700 hover:bg-gray-50"
                  }`}
                >
                  {p}
                </button>
              )
            )}
            <button
              type="button"
              onClick={() => goToPage(currentPage + 1)}
              disabled={currentPage >= totalPages}
              className="inline-flex h-8 w-8 items-center justify-center rounded-md border border-gray-200 text-gray-600 hover:bg-gray-50 disabled:opacity-40"
              aria-label="Next page"
            >
              ›
            </button>
          </div>
        </div>
      </div>

      {/* TRANSACTION DETAIL DRAWER */}
      {selected && (() => {
        const s = selected;
        const sId = getTxId(s);
        const sPosted = !!s.firebase_posted;
        const sPending = s.status === "pending_payment";
        const sCancelled = s.status === "cancelled";
        const items = s.cartItems || [];
        const lineTotal = (it: (typeof items)[number]) =>
          (it.discountedPrice + (it.selectedExtras || []).reduce((n, e) => n + (e.price || 0), 0)) * it.quantity;
        const subtotal = items.reduce((n, it) => n + lineTotal(it), 0);
        const discount = typeof s.voucherDiscount === "number" ? s.voucherDiscount : 0;
        const hasGps = s.formData?.gpsLatitude && s.formData?.gpsLongitude;
        const Row = ({ label, children }: { label: string; children: React.ReactNode }) => (
          <div className="flex items-start justify-between gap-4 py-2">
            <dt className="text-gray-500">{label}</dt>
            <dd className="min-w-0 text-right font-medium text-gray-900">{children}</dd>
          </div>
        );
        const Copy = ({ value }: { value: string }) => (
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(value)}
            title="Copy"
            className="ml-1.5 inline-flex h-5 w-5 items-center justify-center rounded text-gray-400 hover:bg-gray-100 hover:text-gray-700 align-middle"
          >
            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V5a2 2 0 012-2h10" strokeLinecap="round" /></svg>
          </button>
        );
        return (
          <div className="fixed inset-0 z-[100] flex justify-end" role="dialog" aria-modal="true">
            <div className="absolute inset-0 bg-gray-900/30" onClick={() => setSelected(null)} />
            <div className="relative flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
              {/* Header */}
              <div className="flex items-start justify-between gap-4 border-b border-gray-100 px-6 py-5">
                <div className="min-w-0">
                  <p className="text-xs text-gray-500">
                    {fmtDay(s.createdAt)} · {fmtTime(s.createdAt)}
                  </p>
                  <h2 className="mt-1 text-lg font-semibold text-gray-900">
                    {s.formData?.customerName || "Order"}
                  </h2>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs">
                    {sPosted ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-green-50 px-2 py-0.5 font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-500" />Posted to SmartSale
                      </span>
                    ) : sPending ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-amber-50 px-2 py-0.5 font-medium text-amber-700 ring-1 ring-inset ring-amber-600/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />Pending payment
                      </span>
                    ) : sCancelled ? (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-0.5 font-medium text-gray-600 ring-1 ring-inset ring-gray-500/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-gray-400" />Cancelled
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-red-50 px-2 py-0.5 font-medium text-red-700 ring-1 ring-inset ring-red-600/20">
                        <span className="h-1.5 w-1.5 rounded-full bg-red-500" />Paid · not posted
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5 rounded-md bg-gray-100 px-2 py-0.5 font-medium text-gray-700">
                      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: branchDot(s.storeID || "") }} />
                      {shortBranch(s.storeID || "")}
                    </span>
                    {s.formData?.orderType && (
                      <span className="rounded-md bg-gray-100 px-2 py-0.5 font-medium capitalize text-gray-700">{s.formData.orderType}</span>
                    )}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  aria-label="Close"
                  className="inline-flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-md text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                >
                  <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path strokeLinecap="round" d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 space-y-6 overflow-y-auto px-6 py-5 text-sm">
                {!sPosted && !sPending && s.firebase_error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-red-700">
                    <p className="font-medium">Last post attempt failed</p>
                    <p className="mt-0.5 break-words text-xs">{s.firebase_error}</p>
                  </div>
                )}

                {/* Items */}
                <section>
                  <h3 className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">Items</h3>
                  <ul className="divide-y divide-gray-100 rounded-lg border border-gray-200">
                    {items.map((it, i) => (
                      <li key={i} className="flex items-start justify-between gap-4 px-3 py-2.5">
                        <div className="min-w-0">
                          <p className="font-medium text-gray-900">
                            <span className="mr-1.5 tabular-nums text-gray-400">{it.quantity}×</span>
                            {it.title}
                          </p>
                          {(it.selectedExtras || []).length > 0 && (
                            <p className="mt-0.5 text-xs text-gray-500">{it.selectedExtras!.map((e) => e.name).join(", ")}</p>
                          )}
                        </div>
                        <p className="whitespace-nowrap tabular-nums text-gray-700">GHC {fmtMoney(lineTotal(it))}</p>
                      </li>
                    ))}
                  </ul>
                  <dl className="mt-2 px-1">
                    {discount > 0 && (
                      <>
                        <Row label="Subtotal"><span className="tabular-nums">GHC {fmtMoney(subtotal)}</span></Row>
                        <Row label={`Discount${s.promoCode ? ` (${s.promoCode})` : ""}`}>
                          <span className="tabular-nums text-green-700">−GHC {fmtMoney(discount)}</span>
                        </Row>
                      </>
                    )}
                    <div className="flex items-center justify-between border-t border-gray-100 pt-3">
                      <dt className="font-medium text-gray-900">Total paid</dt>
                      <dd className="text-lg font-semibold tabular-nums text-gray-900">GHC {fmtMoney(s.paymentAmount)}</dd>
                    </div>
                  </dl>
                </section>

                {/* Customer */}
                <section>
                  <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Customer</h3>
                  <dl className="divide-y divide-gray-50">
                    <Row label="Name">{s.formData?.customerName || "—"}</Row>
                    <Row label="Phone">
                      {s.formData?.phone ? (
                        <a href={`tel:${s.formData.phone}`} className="text-[#16a34a] hover:underline">{s.formData.phone}</a>
                      ) : "—"}
                    </Row>
                    <Row label="Email"><span className="break-all">{s.formData?.email || "—"}</span></Row>
                    {s.formData?.location && <Row label="Location">{s.formData.location}</Row>}
                    {s.formData?.eta && <Row label="ETA">{s.formData.eta}</Row>}
                    {s.formData?.deliveryNotes && <Row label="Notes"><span className="font-normal italic">{s.formData.deliveryNotes}</span></Row>}
                    {hasGps && (
                      <Row label="GPS">
                        <a
                          href={`https://www.google.com/maps?q=${s.formData.gpsLatitude},${s.formData.gpsLongitude}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#16a34a] hover:underline"
                        >
                          Open in Maps ↗
                        </a>
                      </Row>
                    )}
                  </dl>
                </section>

                {/* Payment */}
                <section>
                  <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">Payment</h3>
                  <dl className="divide-y divide-gray-50">
                    <Row label="Method"><span className="capitalize">{(s.paymentType || "—").toLowerCase().replace(/_/g, " ")}</span></Row>
                    <Row label="Reference">
                      <span className="font-mono text-xs">{s.paymentReference}</span>
                      {s.paymentReference && <Copy value={s.paymentReference} />}
                    </Row>
                    {s.paystackReference && s.paystackReference !== s.paymentReference && (
                      <Row label="Paystack ref">
                        <span className="font-mono text-xs">{s.paystackReference}</span>
                        <Copy value={s.paystackReference} />
                      </Row>
                    )}
                    {s.manualConfirmReason && (
                      <Row label="Confirmed">
                        <span className="font-normal text-amber-700">Manually ({s.manualConfirmReason.replace(/_/g, " ")})</span>
                      </Row>
                    )}
                  </dl>
                </section>

                {/* SmartSale */}
                <section>
                  <h3 className="mb-1 text-xs font-medium uppercase tracking-wide text-gray-400">SmartSale</h3>
                  <dl className="divide-y divide-gray-50">
                    <Row label="Status">
                      {sPosted ? <span className="text-green-700">Posted</span> : sPending ? <span className="text-amber-700">Waiting for payment</span> : sCancelled ? <span className="text-gray-600">Cancelled</span> : <span className="text-red-700">Not posted</span>}
                    </Row>
                    {s.firebase_posted_at && (
                      <Row label="Posted at">{fmtDay(s.firebase_posted_at)} · {fmtTime(s.firebase_posted_at)}</Row>
                    )}
                    <Row label="Order ID">
                      <span className="font-mono text-xs text-gray-600">{sId}</span>
                      <Copy value={sId} />
                    </Row>
                  </dl>
                </section>
              </div>

              {/* Footer actions */}
              <div className="flex items-center gap-2 border-t border-gray-100 px-6 py-4">
                <button
                  type="button"
                  onClick={() => handleDelete(s)}
                  disabled={deleting !== null}
                  className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-red-600 hover:bg-red-50 disabled:opacity-50"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
                <div className="flex-1" />
                {s.status === "paid" && !sPosted && (
                  <button
                    type="button"
                    onClick={() => handlePostToFirebase(s)}
                    disabled={posting === sId}
                    className="inline-flex h-9 items-center rounded-lg bg-[#16a34a] px-4 text-sm font-medium text-white hover:bg-[#15803d] disabled:opacity-50"
                  >
                    {posting === sId ? "Posting…" : "Post to SmartSale"}
                  </button>
                )}
                {sPending && (
                  <button
                    type="button"
                    onClick={() => { setSelected(null); setConfirmingPending(s); setManualRef(""); setManualReason("payment_confirmed_dashboard"); }}
                    className="inline-flex h-9 items-center rounded-lg bg-[#16a34a] px-4 text-sm font-medium text-white hover:bg-[#15803d]"
                  >
                    Confirm payment…
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setSelected(null)}
                  className="inline-flex h-9 items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* CONFIRM PAYMENT MODAL */}
      {confirmingPending && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-gray-900/30 p-4"
          onClick={() => !manualPosting && setConfirmingPending(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md overflow-hidden rounded-xl bg-white shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="border-b border-gray-100 px-6 py-5">
              <h2 className="text-lg font-semibold text-gray-900">Confirm payment</h2>
              <p className="mt-1 text-sm text-gray-500">
                {confirmingPending.formData?.customerName || "Customer"} · GHC {fmtMoney(confirmingPending.paymentAmount)} ·{" "}
                {shortBranch(confirmingPending.storeID || "")}
              </p>
            </div>
            <div className="space-y-4 px-6 py-5 text-sm">
              <div className="rounded-lg bg-amber-50 px-3 py-2.5 text-amber-800">
                Find this payment in the <span className="font-medium">Paystack dashboard</span> first, then paste its
                <span className="font-medium"> full reference</span> (e.g. <span className="font-mono text-xs">sl_1796…_abc123</span>). Never reuse a reference from another order.
              </div>
              <label className="block">
                <span className="mb-1.5 block font-medium text-gray-700">Paystack reference</span>
                <input
                  type="text"
                  value={manualRef}
                  onChange={(e) => setManualRef(e.target.value)}
                  placeholder="Full Paystack reference"
                  className={`${inputCls} w-full font-mono`}
                  disabled={manualPosting}
                  autoFocus
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block font-medium text-gray-700">How was it confirmed?</span>
                <select
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  className={`${inputCls} w-full`}
                  disabled={manualPosting}
                >
                  <option value="payment_confirmed_dashboard">Seen in Paystack dashboard</option>
                  <option value="payment_confirmed_email">Paystack email receipt</option>
                  <option value="payment_confirmed_customer">Customer showed proof</option>
                  <option value="other">Other</option>
                </select>
              </label>
              <dl className="grid grid-cols-2 gap-3 text-xs text-gray-500">
                <div className="rounded-lg border border-gray-200 p-3">
                  <dt className="font-medium text-gray-800">Confirm only</dt>
                  <dd className="mt-0.5">Marks paid. Kitchen is not notified.</dd>
                </div>
                <div className="rounded-lg border border-gray-200 p-3">
                  <dt className="font-medium text-gray-800">Confirm &amp; send</dt>
                  <dd className="mt-0.5">Marks paid and sends it to SmartSale.</dd>
                </div>
              </dl>
            </div>
            <div className="flex items-center justify-end gap-2 border-t border-gray-100 px-6 py-4">
              <button
                type="button"
                onClick={() => !manualPosting && setConfirmingPending(null)}
                disabled={manualPosting}
                className="inline-flex h-9 items-center rounded-lg px-3 text-sm font-medium text-gray-600 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleManualConfirmOnly()}
                disabled={manualPosting || manualRef.trim().length < 5}
                className="inline-flex h-9 items-center rounded-lg border border-gray-200 px-4 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                {manualPosting ? "Saving…" : "Confirm only"}
              </button>
              <button
                type="button"
                onClick={() => handleManualConfirmAndPost()}
                disabled={manualPosting || manualRef.trim().length < 5}
                className="inline-flex h-9 items-center rounded-lg bg-[#16a34a] px-4 text-sm font-medium text-white hover:bg-[#15803d] disabled:opacity-50"
              >
                {manualPosting ? "Sending…" : "Confirm & send"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
