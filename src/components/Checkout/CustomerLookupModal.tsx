"use client";

import React, { useEffect, useState } from "react";
import type { CustomerProfile } from "@/types/customer";

const SESSION_KEY = "checkoutCustomerLookupDone";

type Step = "search" | "confirm";

export function getCheckoutLookupSessionDone(): boolean {
  if (typeof window === "undefined") return false;
  return sessionStorage.getItem(SESSION_KEY) === "1";
}

export function setCheckoutLookupSessionDone() {
  try {
    sessionStorage.setItem(SESSION_KEY, "1");
  } catch {
    /* ignore */
  }
}

interface CustomerLookupModalProps {
  open: boolean;
  onClose: () => void;
  onFound: (profile: CustomerProfile) => void;
}

const orderTypeLabel: Record<string, string> = {
  delivery: "Delivery",
  pickup: "Pickup",
  "dine-in": "Dine in",
};

function ConfirmRow({ label, value }: { label: string; value?: string | null }) {
  if (!value?.trim()) return null;
  return (
    <div className="py-3 sm:py-3.5 border-b border-[#E5E7EB] last:border-0">
      <p className="text-xs sm:text-sm font-black text-gray-400 uppercase tracking-[0.15em] mb-1.5">{label}</p>
      <p className="text-base sm:text-lg font-bold text-[#16a34a] leading-snug break-words">{value}</p>
    </div>
  );
}

const CustomerLookupModal = ({ open, onClose, onFound }: CustomerLookupModalProps) => {
  const [step, setStep] = useState<Step>("search");
  const [pendingProfile, setPendingProfile] = useState<CustomerProfile | null>(null);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [notFoundHint, setNotFoundHint] = useState(false);

  useEffect(() => {
    if (!open) return;
    setStep("search");
    setPendingProfile(null);
    setMessage("");
    setNotFoundHint(false);
    setLoading(false);
  }, [open]);

  if (!open) return null;

  const handleLookup = async () => {
    const trimmed = query.trim();
    if (trimmed.length < 3) {
      setMessage("Please enter your phone number or email.");
      return;
    }

    setLoading(true);
    setMessage("");
    setNotFoundHint(false);

    try {
      const res = await fetch("/api/customers/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      const data = await res.json();

      if (!data.success) {
        setMessage(data.error || "Something went wrong. Please try again.");
        return;
      }

      if (data.found && data.customer) {
        setPendingProfile(data.customer as CustomerProfile);
        setStep("confirm");
        return;
      }

      setNotFoundHint(true);
      setMessage(
        data.message ||
          "We do not have saved details for that yet. You can fill the form below — we will remember you after this order."
      );
    } catch {
      setMessage("Network error. Check your connection and try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleConfirmApply = () => {
    if (!pendingProfile) return;
    setCheckoutLookupSessionDone();
    onFound(pendingProfile);
    onClose();
  };

  const handleNotMe = () => {
    setPendingProfile(null);
    setStep("search");
    setMessage("");
    setNotFoundHint(false);
  };

  const handleSkip = () => {
    setCheckoutLookupSessionDone();
    onClose();
  };

  const isConfirm = step === "confirm" && pendingProfile;

  return (
    <div className="fixed inset-0 bg-black/55 z-[350] flex items-end sm:items-center justify-center p-0 sm:p-6 backdrop-blur-md">
      <div
        className="bg-white rounded-t-[32px] sm:rounded-[48px] shadow-[0_30px_80px_rgba(0,0,0,0.45)] w-full sm:w-[92vw] max-w-4xl overflow-hidden border border-white/20 animate-scaleIn"
        role="dialog"
        aria-labelledby="customer-lookup-title"
        aria-modal="true"
      >
        <div
          className={`relative bg-gradient-to-br from-[#16a34a] to-[#15803d] px-6 sm:px-12 text-center ${
            isConfirm ? "py-8 sm:py-10" : "py-10 sm:py-14"
          }`}
        >
          <button
            type="button"
            onClick={handleSkip}
            disabled={loading}
            className="absolute top-5 right-5 sm:top-6 sm:right-8 w-11 h-11 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center text-white transition-colors disabled:opacity-50"
            aria-label="Close"
          >
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 6L6 18M6 6l12 12" strokeLinecap="round" />
            </svg>
          </button>

          <div
            className={`mx-auto mb-5 bg-white/10 rounded-[28px] flex items-center justify-center shadow-inner ${
              isConfirm ? "w-16 h-16 sm:w-20 sm:h-20" : "w-20 h-20 sm:w-28 sm:h-28"
            }`}
          >
            {isConfirm ? (
              <svg className="w-10 h-10 sm:w-14 sm:h-14 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            ) : (
              <svg className="w-10 h-10 sm:w-14 sm:h-14 text-[#D4AF37]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"
                />
              </svg>
            )}
          </div>
          <h2
            id="customer-lookup-title"
            className="text-3xl sm:text-4xl md:text-[2.75rem] font-black text-white tracking-tight leading-tight"
          >
            {isConfirm ? "Is this you?" : "Welcome back"}
          </h2>
          <p className="text-white/85 text-base sm:text-lg font-medium mt-4 max-w-lg mx-auto leading-relaxed">
            {isConfirm
              ? "Please check the details below. If they look right, confirm and we will fill your checkout form."
              : "Enter the phone number or email you used before. We will look up your saved details."}
          </p>
        </div>

        <div className={isConfirm ? "p-6 sm:p-8 md:p-10" : "p-6 sm:p-10 md:p-12"}>
          {isConfirm ? (
            <>
              <div className="rounded-[28px] border-2 border-[#F3F4F6] bg-[#F9FAFB] px-6 sm:px-10 py-3 sm:py-4 mb-6 sm:mb-8">
                <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-10">
                  <ConfirmRow label="Name" value={pendingProfile.customerName} />
                  <ConfirmRow label="Phone" value={pendingProfile.phone} />
                  <ConfirmRow label="Email" value={pendingProfile.email} />
                  {pendingProfile.orderType && (
                    <ConfirmRow
                      label="Last order type"
                      value={orderTypeLabel[pendingProfile.orderType] || pendingProfile.orderType}
                    />
                  )}
                </div>
                <ConfirmRow label="Delivery address" value={pendingProfile.location} />
                <ConfirmRow label="Special instructions" value={pendingProfile.deliveryNotes} />
              </div>

              <button
                type="button"
                onClick={handleConfirmApply}
                className="w-full py-6 sm:py-7 rounded-[24px] font-black text-white uppercase tracking-[0.12em] text-base sm:text-lg hover:shadow-[0_16px_40px_rgba(212,175,55,0.35)] transform hover:-translate-y-0.5 transition-all duration-300"
                style={{ backgroundColor: "#D4AF37" }}
              >
                Yes — use these details
              </button>

              <button
                type="button"
                onClick={handleNotMe}
                className="w-full mt-4 py-5 sm:py-6 rounded-[24px] font-black text-[#16a34a] bg-[#F3F4F6] hover:bg-gray-200 transition-all text-sm sm:text-base"
              >
                Not me — search again
              </button>
            </>
          ) : (
            <>
              <label
                htmlFor="customerLookupQuery"
                className="block mb-4 font-black text-[#16a34a] text-sm sm:text-base uppercase tracking-[0.12em]"
              >
                Phone or email
              </label>
              <input
                id="customerLookupQuery"
                type="text"
                inputMode="email"
                autoComplete="tel email"
                autoFocus
                placeholder="e.g. 024 123 4567 or name@email.com"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleLookup();
                  }
                }}
                disabled={loading}
                className="w-full rounded-[24px] border-2 border-[#E5E7EB] bg-[#F9FAFB] py-5 sm:py-6 px-6 sm:px-8 outline-none transition-all duration-300 focus:border-[#D4AF37] focus:bg-white focus:shadow-[0_8px_30px_rgba(212,175,55,0.15)] font-bold text-[#16a34a] text-lg sm:text-xl placeholder:text-gray-400 disabled:opacity-50"
              />
              <p className="mt-4 text-sm sm:text-base text-gray-500 font-medium">
                Tip: use the same number or email from your last order with us.
              </p>

              {message && (
                <div
                  className={`mt-6 rounded-2xl px-5 py-4 sm:px-6 sm:py-5 border-2 ${
                    notFoundHint
                      ? "bg-amber-50 border-amber-200 text-amber-900"
                      : "bg-red-50 border-red-200 text-red-800"
                  }`}
                >
                  <p className="text-sm sm:text-base font-semibold leading-relaxed">{message}</p>
                </div>
              )}

              <button
                type="button"
                onClick={handleLookup}
                disabled={loading}
                className="w-full mt-8 sm:mt-10 py-6 sm:py-7 rounded-[24px] font-black text-white uppercase tracking-[0.12em] text-base sm:text-lg disabled:opacity-50 hover:shadow-[0_16px_40px_rgba(212,175,55,0.35)] transform hover:-translate-y-0.5 transition-all duration-300"
                style={{ backgroundColor: "#D4AF37" }}
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-3">
                    <span className="w-6 h-6 border-4 border-white border-t-transparent rounded-full animate-spin" />
                    Looking up…
                  </span>
                ) : (
                  "Find my details"
                )}
              </button>

              <button
                type="button"
                onClick={handleSkip}
                disabled={loading}
                className="w-full mt-4 py-5 sm:py-6 rounded-[24px] font-black text-[#16a34a] bg-[#F3F4F6] hover:bg-gray-200 transition-all text-sm sm:text-base"
              >
                {notFoundHint ? "Continue and fill the form myself" : "I am new here — continue without lookup"}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default CustomerLookupModal;
