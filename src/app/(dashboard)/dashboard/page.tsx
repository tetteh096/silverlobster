"use client";

import React, { useState, useEffect } from "react";
import type { TransactionDocument } from "@/types/order";

const PAGE_SIZE_OPTIONS = [10, 20, 50];

export default function DashboardPage() {
  const [transactions, setTransactions] = useState<TransactionDocument[]>([]);
  const [hangingOnly, setHangingOnly] = useState(false);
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

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/transactions${hangingOnly ? "?hanging=true" : ""}`);
      const data = await res.json();
      if (!data.success) throw new Error(data.error || "Failed to fetch");
      setTransactions(data.transactions || []);
    } catch (e: any) {
      setError(e.message || "Failed to load transactions");
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTransactions();
  }, [hangingOnly]);

  const handlePostToFirebase = async (paymentReference: string) => {
    setPosting(paymentReference);
    try {
      const res = await fetch("/api/transactions/post-to-firebase", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentReference }),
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

  // Filter: by reference, branch, customer name, and date range
  const filtered = transactions.filter((tx) => {
    const searchable =
      (
        getTxId(tx) +
        " " +
        tx.paymentReference +
        " " +
        formatBranchName(tx.storeID || "") +
        " " +
        (tx.formData?.customerName || "") +
        " " +
        (tx.formData?.email || "") +
        " " +
        (tx.formData?.phone || "")
      ).toLowerCase();
    if (searchRef.trim() && !searchable.includes(searchRef.trim().toLowerCase())) return false;
    if (dateFrom || dateTo) {
      const t = new Date(tx.createdAt).getTime();
      if (dateFrom) {
        const from = new Date(dateFrom);
        from.setHours(0, 0, 0, 0);
        if (t < from.getTime()) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo);
        to.setHours(23, 59, 59, 999);
        if (t > to.getTime()) return false;
      }
    }
    return true;
  });

  const totalFiltered = filtered.length;
  const totalPages = Math.max(1, Math.ceil(totalFiltered / pageSize));
  const currentPage = Math.min(Math.max(1, page), totalPages);
  const start = (currentPage - 1) * pageSize;
  const paginated = filtered.slice(start, start + pageSize);

  const goToPage = (p: number) => setPage(Math.max(1, Math.min(p, totalPages)));

  /** Escape a CSV cell (wrap in quotes if contains comma or newline) */
  const csvCell = (v: string | number): string => {
    const s = String(v ?? "");
    if (s.includes(",") || s.includes('"') || s.includes("\n") || s.includes("\r")) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };

  const handleExportCSV = () => {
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
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-gray-800">Transactions</h1>
        <p className="text-gray-500 text-sm mt-1">Search and filter orders, then use pagination to browse.</p>
      </div>

      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-end">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-medium text-gray-500 mb-1">Search</label>
          <input
            type="text"
            value={searchRef}
            onChange={(e) => { setSearchRef(e.target.value); setPage(1); }}
            placeholder="Ref, branch, or customer name..."
            className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">From date</label>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => { setDateFrom(e.target.value); setPage(1); }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-500 mb-1">To date</label>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => { setDateTo(e.target.value); setPage(1); }}
            className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
          />
        </div>
        <div className="flex items-center gap-4">
          <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
            <input
              type="checkbox"
              checked={hangingOnly}
              onChange={(e) => setHangingOnly(e.target.checked)}
              className="rounded border-gray-400 text-amber-600 focus:ring-amber-500"
            />
            Failed to post only
          </label>
          <div className="flex items-center gap-2">
            <label className="text-sm text-gray-600">Per page</label>
            <select
              value={pageSize}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
              className="rounded-lg border border-gray-300 bg-white px-2 py-1.5 text-sm text-gray-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
            >
              {PAGE_SIZE_OPTIONS.map((n) => (
                <option key={n} value={n}>{n}</option>
              ))}
            </select>
          </div>
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={filtered.length === 0}
            className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="mb-6 p-4 rounded-lg bg-red-50 border border-red-200 text-red-700">
          {error}
        </div>
      )}

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <div
              className="inline-block w-10 h-10 border-2 rounded-full animate-spin mb-4"
              style={{ borderColor: "var(--gold-crayola)", borderTopColor: "transparent" }}
            />
            <p className="text-dark-4">Loading transactions…</p>
          </div>
        </div>
      ) : transactions.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <p className="text-gray-500 text-lg">No transactions found.</p>
          {hangingOnly && (
            <button
              type="button"
              onClick={() => setHangingOnly(false)}
              className="mt-4 text-amber-600 hover:underline font-medium"
            >
              Show all transactions
            </button>
          )}
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-12 text-center shadow-sm">
          <p className="text-gray-500 text-lg">No transactions match your filters.</p>
          <button
            type="button"
            onClick={() => { setSearchRef(""); setDateFrom(""); setDateTo(""); setPage(1); }}
            className="mt-4 text-amber-600 hover:underline font-medium"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <div className="rounded-2xl border border-gray-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full min-w-[900px]" style={{ tableLayout: "auto" }}>
              <thead>
                <tr className="border-b border-gray-200 bg-gray-50/80">
                  <th className="text-left py-4 px-5 font-semibold text-gray-700 w-12">#</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Branch</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Date</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700 min-w-[220px]">Order</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Customer</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Amount</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Status</th>
                  <th className="text-left py-4 px-5 font-semibold text-gray-700">Actions</th>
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
                      key={tx.paymentReference}
                      className="border-b border-gray-100 hover:bg-gray-50/70 transition-colors"
                    >
                      <td className="py-4 px-5 text-gray-500 font-medium tabular-nums">{rowNum}</td>
                      <td className="py-4 px-5 text-gray-800 font-medium" title={`Ref: ${txId}`}>
                        {formatBranchName(tx.storeID || "")}
                      </td>
                      <td className="py-4 px-5 text-gray-800 whitespace-nowrap">{formatDate(tx.createdAt)}</td>
                      <td className="py-4 px-5 text-gray-800 text-sm min-w-[220px] max-w-[320px]" title={getOrderName(tx)}>
                        {getOrderName(tx)}
                      </td>
                      <td className="py-4 px-5 text-gray-800">{tx.formData?.customerName || "—"}</td>
                      <td className="py-4 px-5 font-semibold text-gray-800">
                        GHC {typeof tx.paymentAmount === "number" ? tx.paymentAmount.toFixed(2) : tx.paymentAmount}
                      </td>
                      <td className="py-4 px-5">
                        {isPosted ? (
                          <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium" style={{ backgroundColor: "#dcfce7", color: "#166534" }}>
                            Posted
                          </span>
                        ) : isPending ? (
                          <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium" style={{ backgroundColor: "#fef9c3", color: "#854d0e" }}>
                            Pending payment
                          </span>
                        ) : (
                          <span className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium" style={{ backgroundColor: "#fee2e2", color: "#991b1b" }}>
                            Failed to post
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-5">
                        <div className="relative inline-block text-left">
                          <button
                            type="button"
                            onClick={() => setOpenMenuId(openMenuId === txId ? null : txId)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 shadow-sm"
                          >
                            Actions
                            <svg className="w-4 h-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                            </svg>
                          </button>
                          {openMenuId === txId && (
                            <div
                              className="absolute right-0 z-50 mt-1 w-48 rounded-md shadow-lg bg-white ring-1 ring-black/5 divide-y divide-gray-100 focus:outline-none"
                              onMouseLeave={() => setOpenMenuId(null)}
                            >
                              <div className="py-1">
                                <button
                                  type="button"
                                  onClick={() => { setSelected(tx); setOpenMenuId(null); }}
                                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                                >
                                  View details
                                </button>
                                {tx.status === "paid" && !tx.firebase_posted && (
                                  <button
                                    type="button"
                                    onClick={() => { handlePostToFirebase(tx.paymentReference); setOpenMenuId(null); }}
                                    disabled={posting === tx.paymentReference}
                                    className="w-full text-left px-4 py-2 text-sm disabled:opacity-50"
                                    style={{ color: "var(--gold-crayola)" }}
                                  >
                                    {posting === tx.paymentReference ? "Posting…" : "Post to Firebase"}
                                  </button>
                                )}
                                {isPending && (
                                  <>
                                    <button
                                      type="button"
                                      onClick={() => { setConfirmingPending(tx); setManualRef(""); setManualReason("payment_confirmed_dashboard"); setOpenMenuId(null); }}
                                      className="w-full text-left px-4 py-2 text-sm"
                                      style={{ color: "var(--gold-crayola)" }}
                                    >
                                      Confirm payment
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => { setConfirmingPending(tx); setManualRef(""); setManualReason("payment_confirmed_dashboard"); setOpenMenuId(null); }}
                                      className="w-full text-left px-4 py-2 text-sm"
                                      style={{ color: "#16a34a" }}
                                    >
                                      Confirm &amp; post
                                    </button>
                                  </>
                                )}
                              </div>
                              <div className="py-1">
                                <button
                                  type="button"
                                  onClick={() => { handleDelete(tx); setOpenMenuId(null); }}
                                  disabled={deleting === txId}
                                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 disabled:opacity-50"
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
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 px-4 py-4 border-t border-gray-100 bg-gray-50/50">
            <p className="text-sm text-gray-600">
              Showing <span className="font-medium text-gray-800">{totalFiltered === 0 ? 0 : start + 1}</span>
              –<span className="font-medium text-gray-800">{Math.min(start + pageSize, totalFiltered)}</span>
              {" "}of <span className="font-medium text-gray-800">{totalFiltered}</span>
              {totalFiltered !== transactions.length && ` (filtered from ${transactions.length})`}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => goToPage(1)}
                disabled={currentPage <= 1}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                First
              </button>
              <button
                type="button"
                onClick={() => goToPage(currentPage - 1)}
                disabled={currentPage <= 1}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Previous
              </button>
              <span className="px-2 text-sm text-gray-600">
                Page <span className="font-medium text-gray-800">{currentPage}</span> of <span className="font-medium text-gray-800">{totalPages}</span>
              </span>
              <button
                type="button"
                onClick={() => goToPage(currentPage + 1)}
                disabled={currentPage >= totalPages}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Next
              </button>
              <button
                type="button"
                onClick={() => goToPage(totalPages)}
                disabled={currentPage >= totalPages}
                className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-50"
              >
                Last
              </button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => setSelected(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Transaction details"
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between rounded-t-2xl">
              <h2 className="text-xl font-semibold text-dark">Transaction details</h2>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-2 rounded-full hover:bg-gray-100 text-dark-4"
                aria-label="Close"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <div className="p-6 space-y-6">
              <section>
                <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">Order</h3>
                <p className="text-dark font-medium">{getOrderName(selected)}</p>
              </section>
              <section>
                <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">Transaction ID</h3>
                <p className="font-mono text-dark break-all">{selected._id?.toString() || selected.paymentReference}</p>
                <p className="text-sm text-dark-4 mt-1">Paystack reference: {selected.paymentReference}</p>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">Paystack / Payment</h3>
                <ul className="space-y-1 text-dark">
                  <li>Amount: GHC {typeof selected.paymentAmount === "number" ? selected.paymentAmount.toFixed(2) : selected.paymentAmount}</li>
                  <li>Original amount: GHC {typeof selected.originalAmount === "number" ? selected.originalAmount.toFixed(2) : selected.originalAmount}</li>
                  <li>Voucher discount: GHC {typeof selected.voucherDiscount === "number" ? selected.voucherDiscount.toFixed(2) : selected.voucherDiscount}</li>
                  <li>Payment type: {selected.paymentType}</li>
                  {selected.promoCode && <li>Promo: {selected.promoCode} {selected.promoName && `(${selected.promoName})`}</li>}
                  <li>Status: {selected.firebase_posted ? "Posted to Firebase" : "Not posted"}</li>
                  {selected.firebase_error && (
                    <li className="text-red-600 text-sm mt-2">Error: {selected.firebase_error}</li>
                  )}
                </ul>
              </section>

              <section>
                <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">Order / Customer</h3>
                <ul className="space-y-1 text-dark">
                  <li>Name: {selected.formData?.customerName}</li>
                  <li>Phone: {selected.formData?.phone}</li>
                  <li>Email: {selected.formData?.email}</li>
                  <li>Location: {selected.formData?.location}</li>
                  <li>Order type: {selected.formData?.orderType}</li>
                  {selected.formData?.deliveryNotes && <li>Notes: {selected.formData.deliveryNotes}</li>}
                  <li>Store ID: {selected.storeID}</li>
                </ul>
              </section>

              {/* GPS Location Section */}
              {(selected.formData?.gpsLatitude && selected.formData?.gpsLongitude) && (
                <section>
                  <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">GPS Location</h3>
                  <div className="text-dark">
                    {Number(selected.formData.gpsLatitude).toFixed(6)}, {Number(selected.formData.gpsLongitude).toFixed(6)}
                  </div>
                </section>
              )}

              <section>
                <h3 className="text-sm font-semibold text-dark-4 uppercase tracking-wider mb-2">Items</h3>
                <ul className="space-y-2">
                  {(selected.cartItems || []).map((item, i) => (
                    <li key={i} className="flex justify-between text-dark border-b border-gray-100 pb-2">
                      <span>
                        {item.title} × {item.quantity}
                        {(item.selectedExtras || []).length > 0 && (
                          <span className="text-dark-4 text-sm ml-1">
                            ({item.selectedExtras!.map((e) => e.name).join(", ")})
                          </span>
                        )}
                      </span>
                      <span className="font-medium">
                        GHC {((item.discountedPrice + (item.selectedExtras || []).reduce((s, e) => s + (e.price || 0), 0)) * item.quantity).toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>

              <div className="pt-4 border-t flex flex-col sm:flex-row gap-3">
                {selected.status === "paid" && !selected.firebase_posted && (
                  <button
                    type="button"
                    onClick={() => handlePostToFirebase(selected.paymentReference)}
                    disabled={posting === selected.paymentReference}
                    className="flex-1 py-3 rounded-lg font-semibold text-white disabled:opacity-50 transition-opacity"
                    style={{ backgroundColor: "var(--gold-crayola)", color: "var(--black)" }}
                  >
                    {posting === selected.paymentReference ? "Posting…" : "Post to Firebase"}
                  </button>
                )}
                {selected.status === "pending_payment" && (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => { setSelected(null); setConfirmingPending(selected); setManualRef(""); setManualReason("payment_confirmed_dashboard"); }}
                      className="flex-1 py-3 rounded-lg font-semibold disabled:opacity-50 transition-opacity border-2"
                      style={{ borderColor: "var(--gold-crayola)", color: "var(--gold-crayola)", background: "transparent" }}
                    >
                      Confirm payment
                    </button>
                    <button
                      type="button"
                      onClick={() => { setSelected(null); setConfirmingPending(selected); setManualRef(""); setManualReason("payment_confirmed_dashboard"); }}
                      className="flex-1 py-3 rounded-lg font-semibold text-white transition-opacity"
                      style={{ backgroundColor: "var(--gold-crayola)", color: "var(--black)" }}
                    >
                      Confirm &amp; post
                    </button>
                  </div>
                )}
                <button
                  type="button"
                  onClick={() => handleDelete(selected)}
                  disabled={deleting !== null}
                  className="py-3 px-6 rounded-lg font-semibold bg-red-100 text-red-700 hover:bg-red-200 disabled:opacity-50 transition-colors"
                >
                  {deleting ? "Deleting…" : "Delete transaction"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {confirmingPending && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          onClick={() => !manualPosting && setConfirmingPending(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Confirm payment and post"
        >
          <div
            className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-xl font-semibold text-gray-800 mb-2">Confirm payment</h2>
            <p className="text-sm text-gray-500 mb-4">
              Enter the Paystack reference after verifying payment. Then choose:
              <br /><span className="font-medium text-gray-700">Confirm only</span> — marks as paid, stays on dashboard (kitchen not notified).
              <br /><span className="font-medium text-gray-700">Confirm &amp; post</span> — marks as paid and sends to kitchen immediately.
            </p>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Paystack transaction / reference ID *</label>
                <input
                  type="text"
                  value={manualRef}
                  onChange={(e) => setManualRef(e.target.value)}
                  placeholder="e.g. PSK_xxxx... or full reference from Paystack"
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 placeholder-gray-400 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  disabled={manualPosting}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Reason *</label>
                <select
                  value={manualReason}
                  onChange={(e) => setManualReason(e.target.value)}
                  className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-800 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                  disabled={manualPosting}
                >
                  <option value="payment_confirmed_dashboard">Payment confirmed (Paystack dashboard)</option>
                  <option value="payment_confirmed_email">Payment confirmed (customer email)</option>
                  <option value="payment_confirmed_customer">Payment confirmed (customer)</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={() => handleManualConfirmOnly()}
                disabled={manualPosting || manualRef.trim().length < 5}
                className="flex-1 py-3 rounded-lg font-semibold disabled:opacity-50 border-2"
                style={{ borderColor: "var(--gold-crayola)", color: "var(--gold-crayola)", background: "transparent" }}
              >
                {manualPosting ? "Saving…" : "Confirm only"}
              </button>
              <button
                type="button"
                onClick={() => handleManualConfirmAndPost()}
                disabled={manualPosting || manualRef.trim().length < 5}
                className="flex-1 py-3 rounded-lg font-semibold text-white disabled:opacity-50"
                style={{ backgroundColor: "var(--gold-crayola)", color: "var(--black)" }}
              >
                {manualPosting ? "Posting…" : "Confirm & post"}
              </button>
              <button
                type="button"
                onClick={() => !manualPosting && setConfirmingPending(null)}
                disabled={manualPosting}
                className="py-3 px-4 rounded-lg font-semibold border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
