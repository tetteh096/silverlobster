"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { DeliveryConfig, MenuItem } from "@/types/smartsale";

// How often an open page re-checks stock, so sold-out items disappear without a manual refresh
const POLL_INTERVAL_MS = 30_000;

export interface MenuResponse {
  success: boolean;
  menu?: MenuItem[];
  orderingOpen?: boolean;
  orderingStatusReason?: string;
  deliveryConfig?: DeliveryConfig;
}

/**
 * Fetches a branch's menu and keeps it live: polls while the tab is visible and
 * refetches when the user returns to the tab. Only the first load shows `loading`;
 * background refreshes swap the data in silently.
 */
export function useLiveMenu(storeID?: string | null) {
  const [data, setData] = useState<MenuResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const requestId = useRef(0);

  const refresh = useCallback(async (): Promise<MenuResponse | null> => {
    if (!storeID) return null;
    const id = ++requestId.current;
    try {
      const res = await fetch(`/api/menu?storeID=${storeID}`, { cache: "no-store" });
      const json: MenuResponse = await res.json();
      // Ignore responses that arrive after a newer request (e.g. branch switched)
      if (id !== requestId.current) return json;
      if (json.success) {
        setData(json);
        setError(null);
        setLastUpdated(new Date());
      } else {
        setError("Failed to load menu");
      }
      return json;
    } catch (err) {
      console.error("Error loading menu:", err);
      if (id === requestId.current) setError("Failed to load menu. Please try again.");
      return null;
    }
  }, [storeID]);

  useEffect(() => {
    setData(null);
    setError(null);
    setLastUpdated(null);
    if (!storeID) return;

    setLoading(true);
    refresh().finally(() => setLoading(false));

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, POLL_INTERVAL_MS);
    // focus and visibilitychange often fire together; refetch at most once every few seconds
    let lastWake = 0;
    const onVisible = () => {
      if (document.visibilityState !== "visible" || Date.now() - lastWake < 5_000) return;
      lastWake = Date.now();
      refresh();
    };
    document.addEventListener("visibilitychange", onVisible);
    window.addEventListener("focus", onVisible);

    return () => {
      requestId.current++;
      clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("focus", onVisible);
    };
  }, [storeID, refresh]);

  return { data, loading, error, lastUpdated, refresh };
}
