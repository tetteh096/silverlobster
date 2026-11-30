"use client";

import React, { useState, useEffect } from "react";
import type { TransactionDocument } from "@/types/order";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<TransactionDocument[]>([]);
  const [statusFilter, setStatusFilter] = useState<'all' | 'posted' | 'paid_not_posted' | 'pending_payment' | 'failed'>('all');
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
  }, [page, pageSize, statusFilter, debouncedSearch, dateFrom, dateTo]);

  // New search text → back to page 1.
  useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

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
  const hasFilters = Boolean(searchRef.trim() || dateFrom || dateTo || statusFilter !== 'all');
  const totalFiltered = total;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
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
      const status = tx.firebase_posted ? "Posted" : tx.status === "pending_payment" ? "Pending payment" : "Failed to post";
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

  return (
    <>
      {/* PAGE HEADER */}
      <div className="mb-8">
        <p className="text-xs font-black uppercase tracking-[0.25em] text-[#D4AF37] mb-1">Admin Panel</p>
        <h1 className="text-4xl font-black text-[#16a34a] uppercase tracking-tight">Transactions</h1>
        <p className="text-gray-500 text-sm mt-1 font-medium">Search, filter and manage all incoming orders.</p>
      </div>

      {/* STATS STRIP */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: "Total", value: counts.total, color: "#16a34a", bg: "#EFF1F8" },
          { label: "Posted", value: counts.posted, color: "#166534", bg: "#dcfce7" },
          { label: "Unposted", value: counts.unposted, color: "#991b1b", bg: "#fee2e2" },
          { label: "Pending", value: counts.pending, color: "#854d0e", bg: "#fef9c3" },
        ].map(s => (
          <div key={s.label} className="rounded-2xl p-5 shadow-sm border border-white" style={{ backgroundColor: s.bg }}>
            <span className="text-[10px] font-black uppercase tracking-widest block mb-1" style={{ color: s.color, opacity: 0.7 }}>{s.label}</span>
            <span className="text-3xl font-black" style={{ color: s.color }}>{s.value}</span>
          </div>
        ))}
      </div>

      {/* FILTER BAR */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
          <div className="flex-1 min-w-[200px]">
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Search</label>
            <div className="relative">
              <svg className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}/></svg>
              <input
                type="text"
                value={searchRef}
                onChange={(e) => { setSearchRef(e.target.value); setPage(1); }}
                placeholder="Ref, branch, or customer name..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 pl-10 pr-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 font-medium"
              />
            </div>
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">From date</label>
            <input
              type="date"
              value={dateFrom}
              onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 font-medium"
            />
          </div>
          <div>
            <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">To date</label>
            <input
              type="date"
              value={dateTo}
              onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
              className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 font-medium"
            />
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Status</label>
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value as any); setPage(1); }}
                className="rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none focus:ring-2 focus:ring-[#16a34a]/10 font-bold min-w-[170px]"
              >
                <option value="all">All statuses</option>
                <option value="posted">Posted ✓</option>
                <option value="paid_not_posted">Unposted</option>
                <option value="pending_payment">Pending Payment</option>
                <option value="failed">Failed</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-[10px] font-black uppercase tracking-widest text-gray-400">Per page</label>
              <select
                value={pageSize}
                onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                className="rounded-xl border border-gray-200 bg-gray-50 px-3 py-3 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none font-bold"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleTriggerCron}
              disabled={runningCron}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-black text-gray-700 uppercase tracking-widest hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {runningCron ? (
                <div className="w-4 h-4 border-2 border-gray-400 border-t-gray-800 rounded-full animate-spin" />
              ) : (
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                </svg>
              )}
              {runningCron ? "Triggering..." : "Trigger Cron"}
            </button>
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={totalFiltered === 0}
              className="flex items-center gap-2 rounded-xl border-2 border-[#16a34a] bg-[#16a34a] px-5 py-3 text-sm font-black text-white uppercase tracking-widest hover:bg-[#15803d] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-5 rounded-2xl bg-red-50 border-2 border-red-200 text-red-700 font-bold flex items-center gap-3">
          <svg className="w-5 h-5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <div className="text-center">
            <div className="inline-block w-14 h-14 border-4 border-[#16a34a] border-t-[#D4AF37] rounded-full animate-spin mb-6" />
            <p className="text-[#16a34a] font-black uppercase tracking-widest text-sm">Loading transactions…</p>
          </div>
        </div>
      ) : transactions.length === 0 && !hasFilters ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-16 text-center">
          <svg className="w-14 h-14 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg>
          <p className="text-gray-400 font-black uppercase tracking-widest text-sm">No transactions found.</p>
          {statusFilter !== 'all' && (
            <button type="button" onClick={() => setStatusFilter('all')} className="mt-4 text-[#D4AF37] font-black uppercase tracking-widest text-xs hover:underline">Show all transactions</button>
          )}
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-200 bg-white p-16 text-center">
          <svg className="w-14 h-14 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35" strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}/></svg>
          <p className="text-gray-400 font-black uppercase tracking-widest text-sm mb-4">No transactions match your filters.</p>
          <button type="button" onClick={() => { setSearchRef(""); setDateFrom(""); setDateTo(""); setStatusFilter('all'); setPage(1); }} className="px-6 py-3 rounded-xl bg-[#16a34a] text-white font-black uppercase tracking-widest text-xs">Clear filters</button>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-100 bg-white shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]" style={{ tableLayout: "auto" }}>
              <thead>
                <tr className="border-b-2 border-gray-100 bg-[#16a34a]">
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60 w-12">#</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Branch</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Date</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60 min-w-[220px]">Order</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Customer</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Amount</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Status</th>
                  <th className="text-left py-4 px-5 text-[10px] font-black uppercase tracking-widest text-white/60">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginated.map((tx, idx) => {
                  const txId = getTxId(tx);
                  const rowNum = start + idx + 1;
                  const isPosted = !!tx.firebase_posted;
                  const isPending = tx.status === "pending_payment";
                  return (
                    <tr
                      key={txId}
                      className="border-b border-gray-50 hover:bg-[#F5F7FF] transition-colors group"
                    >
                      <td className="py-4 px-5 text-gray-400 font-black text-xs tabular-nums">{rowNum}</td>
                      <td className="py-4 px-5 font-black text-[#16a34a] text-sm" title={`Ref: ${txId}`}>
                        {formatBranchName(tx.storeID || "")}
                      </td>
                      <td className="py-4 px-5 text-gray-500 font-bold text-sm whitespace-nowrap">{formatDate(tx.createdAt)}</td>
                      <td className="py-4 px-5 text-gray-700 font-medium text-sm min-w-[220px] max-w-[300px]" title={getOrderName(tx)}>
                        {getOrderName(tx)}
                      </td>
                      <td className="py-4 px-5 font-bold text-gray-800 text-sm">{tx.formData?.customerName || "—"}</td>
                      <td className="py-4 px-5 font-black text-[#16a34a]">
                        GHC {typeof tx.paymentAmount === "number" ? tx.paymentAmount.toFixed(2) : tx.paymentAmount}
                      </td>
                      <td className="py-4 px-5">
                        {isPosted ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest" style={{ backgroundColor: "#dcfce7", color: "#166534" }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-green-500 inline-block"></span>Posted
                          </span>
                        ) : isPending ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest" style={{ backgroundColor: "#fef9c3", color: "#854d0e" }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-yellow-500 inline-block animate-pulse"></span>Pending Payment
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10px] font-black uppercase tracking-widest" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>
                            <span className="w-1.5 h-1.5 rounded-full bg-red-500 inline-block"></span>Unposted
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === txId ? null : txId)}
                            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border-2 border-[#16a34a]/20 bg-white text-xs font-black uppercase tracking-widest text-[#16a34a] hover:border-[#16a34a] hover:bg-[#16a34a] hover:text-white transition-all shadow-sm"
                          >
                            Actions
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {openMenuId === txId && (
                            <div
                              className="absolute right-0 z-50 mt-2 w-52 rounded-2xl shadow-xl bg-white border border-gray-100 overflow-hidden"
                              onMouseLeave={() => setOpenMenuId(null)}
                            >
                              <div className="p-1">
                                <button
                                  type="button"
                                  onClick={() => { setSelected(tx); setOpenMenuId(null); }}
                                  className="w-full text-left px-4 py-3 text-sm font-bold text-[#16a34a] hover:bg-gray-50 rounded-xl"
                                >
                                  View details
                                </button>
                                {tx.status === "paid" && !tx.firebase_posted && (
                                  <button
                                    type="button"
                                    onClick={() => { handlePostToFirebase(tx); setOpenMenuId(null); }}
                                    disabled={posting === getTxId(tx)}
                                    className="w-full text-left px-4 py-3 text-sm font-bold hover:bg-gray-50 rounded-xl disabled:opacity-50"
                                    style={{ color: "#854d0e" }}
                                  >
                                    {posting === getTxId(tx) ? "Posting…" : "Post to Firebase"}
                                  </button>
                                )}
                                {isPending && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => { setConfirmingPending(tx); setManualRef(""); setManualReason("payment_confirmed_dashboard"); setOpenMenuId(null); }}
                                      className="w-full text-left px-4 py-3 text-sm font-bold hover:bg-gray-50 rounded-xl"
                                      style={{ color: "#854d0e" }}
                                    >
                                      Confirm payment
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => { setConfirmingPending(tx); setManualRef(""); setManualReason("payment_confirmed_dashboard"); setOpenMenuId(null); }}
                                      className="w-full text-left px-4 py-3 text-sm font-bold hover:bg-gray-50 rounded-xl"
                                      style={{ color: "#166534" }}
                                    >
                                      Confirm &amp; post
                                    </button>
                                  </>
                                )}
                              </div>
                              <div className="border-t border-gray-100 p-1">
                                <button
                                  type="button"
                                  onClick={() => { handleDelete(tx); setOpenMenuId(null); }}
                                  disabled={deleting === txId}
                                  className="w-full text-left px-4 py-3 text-sm font-bold text-red-600 hover:bg-red-50 rounded-xl disabled:opacity-50"
                                >
                                  {deleting === txId ? "Deleting…" : "Delete"}
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {/* PAGINATION */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-6 py-5 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm font-bold text-gray-400">
              Showing <span className="text-[#16a34a] font-black">{totalFiltered === 0 ? 0 : start + 1}</span>
              {" – "}<span className="text-[#16a34a] font-black">{Math.min(start + pageSize, totalFiltered)}</span>
              {" of "}<span className="text-[#16a34a] font-black">{totalFiltered}</span>
              {hasFilters && totalFiltered !== counts.total && <span className="text-gray-400"> (filtered from {counts.total})</span>}
            </p>
            <div className="flex items-center gap-2">
              {[
                { label: "«", action: () => goToPage(1), disabled: currentPage <= 1 },
                { label: "‹", action: () => goToPage(currentPage - 1), disabled: currentPage <= 1 },
                { label: "›", action: () => goToPage(currentPage + 1), disabled: currentPage >= totalPages },
                { label: "»", action: () => goToPage(totalPages), disabled: currentPage >= totalPages },
              ].map((b, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={b.action}
                  disabled={b.disabled}
                  className="w-10 h-10 rounded-xl border-2 border-gray-200 bg-white font-black text-[#16a34a] text-lg hover:border-[#16a34a] hover:bg-[#16a34a] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                >
                  {b.label}
                </button>
              ))}
              <div className="px-4 py-2 rounded-xl bg-[#16a34a] text-white text-sm font-black">
                {currentPage} / {totalPages}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TRANSACTION DETAIL MODAL */}
      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-[32px] shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="sticky top-0 bg-[#16a34a] rounded-t-[32px] px-8 py-6 flex items-center justify-between">
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-white/60 mb-1">Order Record</p>
                <h2 className="text-2xl font-black text-white uppercase tracking-tight">Transaction Details</h2>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-8 space-y-6">
              {/* Items */}
              <div>
                <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Items Ordered</p>
                <div className="rounded-2xl border border-gray-100 overflow-hidden">
                  {(selected.cartItems || []).map((item, i) => (
                    <div key={i} className="flex justify-between items-center px-5 py-4 border-b border-gray-50 last:border-0 hover:bg-gray-50">
                      <div>
                        <span className="font-black text-[#16a34a] text-base block">{item.title} <span className="text-gray-500">× {item.quantity}</span></span>
                        {(item.selectedExtras || []).length > 0 && (
                          <span className="text-sm text-gray-500 font-medium">{item.selectedExtras!.map((e) => e.name).join(", ")}</span>
                        )}
                      </div>
                      <span className="font-black text-[#16a34a] text-base">
                        GHC {((item.discountedPrice + (item.selectedExtras || []).reduce((s, e) => s + (e.price || 0), 0)) * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  ))}
                  <div className="flex justify-between items-center px-5 py-4 bg-[#16a34a]">
                    <span className="font-black text-white/70 text-xs uppercase tracking-widest">Total Paid</span>
                    <span className="font-black text-white text-2xl">GHC {typeof selected.paymentAmount === "number" ? selected.paymentAmount.toFixed(2) : selected.paymentAmount}</span>
                  </div>
                </div>
              </div>

              {/* Two column info */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Customer</p>
                  <ul className="space-y-2 text-base">
                    <li className="font-black text-[#16a34a]">{selected.formData?.customerName || "—"}</li>
                    <li className="text-gray-500">{selected.formData?.phone || "—"}</li>
                    <li className="text-gray-500">{selected.formData?.email || "—"}</li>
                    <li className="text-gray-500 capitalize">{selected.formData?.orderType || "—"}</li>
                    {selected.formData?.location && <li className="text-gray-500 text-sm leading-snug">{selected.formData.location}</li>}
                    {selected.formData?.deliveryNotes && <li className="text-gray-500 italic text-sm">{selected.formData.deliveryNotes}</li>}
                  </ul>
                </div>
                <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-3">Payment</p>
                  <ul className="space-y-2 text-base">
                    <li><span className="text-gray-400">Type:</span> <span className="font-bold text-[#16a34a]">{selected.paymentType || "—"}</span></li>
                    <li><span className="text-gray-400">Original:</span> <span className="font-bold text-[#16a34a]">GHC {typeof selected.originalAmount === "number" ? selected.originalAmount.toFixed(2) : selected.originalAmount}</span></li>
                    {(selected.voucherDiscount ?? 0) > 0 && <li><span className="text-gray-400">Discount:</span> <span className="font-bold text-green-600">−GHC {typeof selected.voucherDiscount === "number" ? selected.voucherDiscount.toFixed(2) : selected.voucherDiscount}</span></li>}
                    {selected.promoCode && <li><span className="text-gray-400">Promo:</span> <span className="font-bold text-[#16a34a]">{selected.promoCode}</span></li>}
                    <li><span className="text-gray-400">Status:</span> <span className={`font-black ${selected.firebase_posted ? "text-green-600" : "text-red-600"}`}>{selected.firebase_posted ? "Posted ✓" : "Not posted"}</span></li>
                    {selected.firebase_error && <li className="text-red-500 text-sm">{selected.firebase_error}</li>}
                  </ul>
                </div>
              </div>

              {/* IDs */}
              <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100">
                <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">Transaction ID</p>
                <p className="font-mono text-sm text-[#16a34a] break-all">{selected._id?.toString() || selected.paymentReference}</p>
                <p className="font-mono text-sm text-gray-500 mt-1 break-all">Ref: {selected.paymentReference}</p>
              </div>

              {/* GPS */}
              {(selected.formData?.gpsLatitude && selected.formData?.gpsLongitude) && (
                <div className="rounded-2xl bg-gray-50 p-5 border border-gray-100">
                  <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-2">GPS</p>
                  <p className="font-mono text-base text-[#16a34a]">{Number(selected.formData.gpsLatitude).toFixed(6)}, {Number(selected.formData.gpsLongitude).toFixed(6)}</p>
                </div>
              )}

              {/* Action buttons */}
              <div className="pt-2 flex flex-col sm:flex-row gap-3">
                {selected.status === "paid" && !selected.firebase_posted && (
                  <button
                    type="button"
                    onClick={() => handlePostToFirebase(selected)}
                    disabled={posting === getTxId(selected)}
                    className="flex-1 py-4 rounded-2xl font-black text-white text-base uppercase tracking-widest disabled:opacity-50 transition-all hover:-translate-y-0.5"
                    style={{ backgroundColor: "#854d0e" }}
                  >
                    {posting === getTxId(selected) ? "Posting…" : "Post to Firebase"}
                  </button>
                )}
                {selected.status === "pending_payment" && (
                  <>
                    <button
                      type="button"
                      onClick={() => { setSelected(null); setConfirmingPending(selected); setManualRef(""); setManualReason("payment_confirmed_dashboard"); }}
                      className="flex-1 py-4 rounded-2xl font-black text-base uppercase tracking-widest border-2 border-[#16a34a] text-[#16a34a] hover:bg-[#16a34a] hover:text-white transition-all"
                    >
                      Confirm payment
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelected(null); setConfirmingPending(selected); setManualRef(""); setManualReason("payment_confirmed_dashboard"); }}
                      className="flex-1 py-4 rounded-2xl font-black text-base uppercase tracking-widest bg-[#16a34a] text-white hover:bg-[#15803d] transition-all"
                    >
                      Confirm &amp; post
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(selected)}
                  disabled={deleting !== null}
                  className="py-4 px-6 rounded-2xl font-black text-base uppercase tracking-widest bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-50 transition-all border-2 border-red-100"
                >
                  {deleting ? "Deleting…" : "Delete"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONFIRM PAYMENT MODAL */}
      {confirmingPending && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/40 backdrop-blur-md"
          onClick={() => !manualPosting && setConfirmingPending(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-[32px] shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#16a34a] px-8 py-6">
              <p className="text-[10px] font-black uppercase tracking-widest text-white/50 mb-1">Manual Action</p>
              <h2 className="text-xl font-black text-white uppercase">Confirm Payment</h2>
            </div>
            <div className="p-8">
              <p className="text-sm text-gray-500 font-medium mb-6 leading-relaxed">
                Enter the Paystack reference after verifying payment in the Paystack dashboard.
                <br /><span className="font-bold text-[#16a34a]">Confirm only</span> — marks as paid, kitchen not notified.
                <br /><span className="font-bold text-[#16a34a]">Confirm &amp; post</span> — marks paid and sends to kitchen.
              </p>
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Paystack Reference *</label>
                  <input
                    type="text"
                    value={manualRef}
                    onChange={(e) => setManualRef(e.target.value)}
                    placeholder="e.g. PSK_xxxx or full Paystack reference"
                    className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 placeholder-gray-400 focus:border-[#16a34a] focus:outline-none font-medium"
                    disabled={manualPosting}
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-black uppercase tracking-widest text-gray-400 mb-2">Reason *</label>
                  <select
                    value={manualReason}
                    onChange={(e) => setManualReason(e.target.value)}
                    className="w-full rounded-xl border-2 border-gray-200 bg-gray-50 px-4 py-3 text-sm text-gray-800 focus:border-[#16a34a] focus:outline-none font-bold"
                    disabled={manualPosting}
                  >
                    <option value="payment_confirmed_dashboard">Confirmed via Paystack dashboard</option>
                    <option value="payment_confirmed_email">Confirmed via customer email</option>
                    <option value="payment_confirmed_customer">Confirmed by customer</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>
              <div className="mt-6 flex gap-3">
                <button
                  type="button"
                  onClick={() => handleManualConfirmOnly()}
                  disabled={manualPosting || manualRef.trim().length < 5}
                  className="flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-widest border-2 border-[#16a34a] text-[#16a34a] hover:bg-[#16a34a] hover:text-white disabled:opacity-40 transition-all"
                >
                  {manualPosting ? "Saving…" : "Confirm only"}
                </button>
                <button
                  type="button"
                  onClick={() => handleManualConfirmAndPost()}
                  disabled={manualPosting || manualRef.trim().length < 5}
                  className="flex-1 py-4 rounded-2xl font-black text-sm uppercase tracking-widest bg-[#16a34a] text-white hover:bg-[#15803d] disabled:opacity-40 transition-all"
                >
                  {manualPosting ? "Posting…" : "Confirm & post"}
                </button>
                <button
                  type="button"
                  onClick={() => !manualPosting && setConfirmingPending(null)}
                  disabled={manualPosting}
                  className="py-4 px-5 rounded-2xl font-black text-sm border-2 border-gray-200 text-gray-500 hover:bg-gray-50 disabled:opacity-40"
                >
                  ✕
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
