"use client";
import React, { useState, useMemo, Suspense, useCallback } from "react";
import dynamic from "next/dynamic";
import { useBranch } from "@/app/context/BranchContext";
import type { CustomerProfile } from "@/types/customer";

// Dynamically import MapLocationPicker to avoid SSR issues
const MapLocationPicker = dynamic(
  () => import("./MapLocationPicker"),
  { 
    ssr: false, 
    loading: () => (
      <div className="w-full bg-blue-100 text-blue-800 py-2.5 px-4 rounded-lg text-sm animate-pulse">
        Loading map...
      </div>
    ) 
  }
);

const parseGpsLocation = (gpsLocation?: string): { lat: number; lng: number } | null => {
  if (!gpsLocation) return null;
  const [latRaw, lngRaw] = gpsLocation.split(",").map((v) => v.trim());
  const lat = Number(latRaw);
  const lng = Number(lngRaw);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
  return { lat, lng };
};

const toRadians = (value: number) => (value * Math.PI) / 180;

const calculateDistanceKm = (
  origin: { lat: number; lng: number },
  destination: { lat: number; lng: number }
): number => {
  const earthRadiusKm = 6371;
  const dLat = toRadians(destination.lat - origin.lat);
  const dLng = toRadians(destination.lng - origin.lng);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(origin.lat)) *
      Math.cos(toRadians(destination.lat)) *
      Math.sin(dLng / 2) *
      Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return earthRadiusKm * c;
};

const calculateDeliveryFee = (distanceKm: number, basePrice: number, pricePerKm: number): number => {
  const fee = basePrice + (pricePerKm * distanceKm);
  return Number(Math.max(0, fee).toFixed(2));
};

const Billing = ({
  onVoucherApplied,
  customerPrefill,
  customerPrefillKey = 0,
  onOpenCustomerLookup,
  highlightSection = false,
}: {
  onVoucherApplied?: (discount: number) => void;
  customerPrefill?: CustomerProfile | null;
  customerPrefillKey?: number;
  onOpenCustomerLookup?: () => void;
  highlightSection?: boolean;
}) => {
  const { selectedBranch } = useBranch();
  const [orderType, setOrderType] = useState<'delivery' | 'pickup' | 'dine-in'>('delivery');
  const [preparationTime, setPreparationTime] = useState<string>('30'); // in minutes
  const [addressValue, setAddressValue] = useState<string>('');
  const [deliveryDistanceKm, setDeliveryDistanceKm] = useState<number | null>(null);
  const [deliveryFee, setDeliveryFee] = useState<number>(0);
  const [deliveryEtaMin, setDeliveryEtaMin] = useState<number | null>(null);
  const [deliveryFeatureEnabled, setDeliveryFeatureEnabled] = useState<boolean>(true);
  const [locationPickerEnabled, setLocationPickerEnabled] = useState<boolean>(true);
  const [deliveryBasePrice, setDeliveryBasePrice] = useState<number>(0);
  const [deliveryPricePerKm, setDeliveryPricePerKm] = useState<number>(0);
  const [configLoading, setConfigLoading] = useState<boolean>(false);
  
  // GPS coordinates from map selection (updates every time user picks a new spot)
  const [mapLatitude, setMapLatitude] = useState<number | null>(null);
  const [mapLongitude, setMapLongitude] = useState<number | null>(null);

  const branchCoordinates = useMemo(() => {
    return parseGpsLocation(selectedBranch?.contactInfo?.gpsLocation);
  }, [selectedBranch?.contactInfo?.gpsLocation]);

  React.useEffect(() => {
    // Keep order type valid whenever branch delivery settings change.
    if (!deliveryFeatureEnabled && orderType === 'delivery') {
      setOrderType('pickup');
    }
  }, [deliveryFeatureEnabled, orderType]);

  React.useEffect(() => {
    const fetchDeliveryConfig = async () => {
      if (!selectedBranch?.id) {
        setDeliveryFeatureEnabled(true);
        setLocationPickerEnabled(true);
        setDeliveryBasePrice(0);
        setDeliveryPricePerKm(0);
        return;
      }

      try {
        setConfigLoading(true);
        const response = await fetch(`/api/menu?storeID=${selectedBranch.id}`);
        const data = await response.json();
        const cfg = data?.deliveryConfig;

        setDeliveryFeatureEnabled(Boolean(cfg?.enabled));
        setLocationPickerEnabled(Boolean(cfg?.locationPickerEnabled));
        setDeliveryBasePrice(Number(cfg?.basePrice || 0));
        setDeliveryPricePerKm(Number(cfg?.pricePerKm || 0));

        // Set default delivery fee if location picker is disabled (free delivery scenario)
        if (!cfg?.locationPickerEnabled && orderType === 'delivery') {
          setDeliveryFee(Number(cfg?.basePrice || 0));
          setDeliveryDistanceKm(0); // Set to 0 for no distance calculation
        }
      } catch (error) {
        console.warn('Failed to fetch delivery config:', error);
        setDeliveryFeatureEnabled(false);
        setLocationPickerEnabled(false);
        setDeliveryBasePrice(0);
        setDeliveryPricePerKm(0);
      } finally {
        setConfigLoading(false);
      }
    };

    fetchDeliveryConfig();
  }, [selectedBranch?.id, orderType]);

  // Calculate ETA based on current time + preparation time
  const eta = useMemo(() => {
    const now = new Date();
    const minutes = parseInt(preparationTime) || 0;
    now.setMinutes(now.getMinutes() + minutes);
    
    // Format as HH:MM (24-hour format)
    const hours = String(now.getHours()).padStart(2, '0');
    const mins = String(now.getMinutes()).padStart(2, '0');
    return `${hours}:${mins}`;
  }, [preparationTime]);

  const handleLocationSelect = useCallback((
    address: string,
    lat?: number,
    lng?: number,
    routeMeta?: { distanceKm?: number; durationMin?: number }
  ) => {
    setAddressValue(address);

    if (typeof lat === "number" && Number.isFinite(lat) && typeof lng === "number" && Number.isFinite(lng)) {
      setMapLatitude(lat);
      setMapLongitude(lng);
    }

    if (
      branchCoordinates &&
      typeof lat === "number" &&
      Number.isFinite(lat) &&
      typeof lng === "number" &&
      Number.isFinite(lng)
    ) {
      const routeDistance = routeMeta?.distanceKm;
      const distance =
        typeof routeDistance === 'number' && Number.isFinite(routeDistance)
          ? routeDistance
          : calculateDistanceKm(branchCoordinates, { lat, lng });
      setDeliveryDistanceKm(Number(distance.toFixed(2)));
      setDeliveryFee(calculateDeliveryFee(distance, deliveryBasePrice, deliveryPricePerKm));
      setDeliveryEtaMin(
        typeof routeMeta?.durationMin === 'number' && Number.isFinite(routeMeta.durationMin)
          ? routeMeta.durationMin
          : null
      );
    } else {
      setDeliveryDistanceKm(null);
      setDeliveryFee(0);
      setDeliveryEtaMin(null);
    }

    const locationInput = document.getElementById('location') as HTMLInputElement;
    if (locationInput) {
      locationInput.value = address;
    }
  }, [branchCoordinates, deliveryBasePrice, deliveryPricePerKm]);

  React.useEffect(() => {
    if (!customerPrefill) return;

    const setField = (id: string, value: string) => {
      const el = document.getElementById(id) as HTMLInputElement | HTMLTextAreaElement | null;
      if (el) el.value = value;
    };

    if (customerPrefill.customerName?.trim()) {
      setField("customerName", customerPrefill.customerName.trim());
    }
    if (customerPrefill.phone?.trim()) {
      setField("phone", customerPrefill.phone.trim());
    }
    if (customerPrefill.email?.trim()) {
      setField("email", customerPrefill.email.trim());
    }
    if (customerPrefill.deliveryNotes) {
      setField("deliveryNotes", customerPrefill.deliveryNotes);
    }

    if (
      customerPrefill.orderType &&
      customerPrefill.orderType !== "delivery"
    ) {
      setOrderType(customerPrefill.orderType);
    }

    const loc = customerPrefill.location?.trim();
    if (loc) {
      setAddressValue(loc);
      if (
        typeof customerPrefill.gpsLatitude === "number" &&
        typeof customerPrefill.gpsLongitude === "number"
      ) {
        handleLocationSelect(
          loc,
          customerPrefill.gpsLatitude,
          customerPrefill.gpsLongitude
        );
      } else {
        setField("location", loc);
      }
    }
  }, [customerPrefill, customerPrefillKey, handleLocationSelect]);

  const inputClass = "w-full rounded-[20px] border-2 border-[#F3F4F6] bg-white py-4 px-6 outline-none transition-all duration-300 focus:border-[#D4AF37] focus:shadow-sm font-bold text-[#16a34a] placeholder:text-gray-400 text-sm sm:text-base";
  const labelClass = "block mb-3 font-black text-[#16a34a] text-[11px] uppercase tracking-[0.2em]";

  return (
    <div
      id="checkout-billing-section"
      className={`mt-8 scroll-mt-28 rounded-[32px] transition-all duration-500 ${
        highlightSection
          ? "ring-4 ring-[#D4AF37] ring-offset-4 ring-offset-gray-100 shadow-[0_0_40px_rgba(212,175,55,0.35)]"
          : ""
      }`}
    >
      <div className="flex flex-col gap-5 mb-8">
        <div className="flex items-center gap-4">
          <div className="w-1.5 h-10 bg-[#D4AF37] rounded-full"></div>
          <h2 className="font-black text-[#16a34a] text-2xl sm:text-3xl tracking-tight">
            Checkout Details
          </h2>
        </div>
        {highlightSection && (
          <p className="text-sm sm:text-base font-bold text-[#B8941F] bg-[#FFFBEA] border-2 border-[#D4AF37]/40 rounded-2xl px-5 py-4">
            Fill in your name and any missing details below, then confirm and pay.
          </p>
        )}
        {onOpenCustomerLookup && (
          <button
            type="button"
            onClick={onOpenCustomerLookup}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-3 py-4 sm:py-5 px-6 sm:px-8 rounded-[24px] font-black text-[#16a34a] bg-[#FFFBEA] border-2 border-[#D4AF37]/50 hover:border-[#D4AF37] hover:shadow-[0_12px_30px_rgba(212,175,55,0.2)] transition-all text-sm sm:text-base"
          >
            <span className="w-10 h-10 rounded-full bg-[#D4AF37]/20 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-[#B8941F]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </span>
            Look up saved details (phone or email)
          </button>
        )}
      </div>

      {/* Order Type Selection */}
      <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] rounded-[32px] p-6 sm:p-10 border border-[#F3F4F6] mb-8">
        <label className={labelClass}>
          ORDER PREFERENCE <span className="text-[#D4AF37] ml-1">*</span>
        </label>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Delivery Card */}
          {deliveryFeatureEnabled && !configLoading && (
            <button
              type="button"
              onClick={() => setOrderType('delivery')}
              className={`relative flex flex-col items-center p-6 rounded-[24px] border-2 transition-all duration-300 ${
                orderType === 'delivery' 
                  ? 'border-[#D4AF37] bg-[#FFFBEA] shadow-md scale-[1.02]' 
                  : 'border-[#F3F4F6] bg-[#F9FAFB] hover:border-[#16a34a] hover:bg-white'
              }`}
            >
              <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
                orderType === 'delivery' ? 'bg-[#D4AF37] text-white' : 'bg-white text-[#16a34a]'
              }`}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M10 17h4m-2 1v1M5 12h14m-12 0v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5M7 12V6a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6" />
                </svg>
              </div>
              <span className="font-black text-[#16a34a] text-sm uppercase mb-1">Delivery</span>
              <p className="text-[10px] text-gray-500 font-bold uppercase text-center">To your door</p>
              {orderType === 'delivery' && (
                <div className="absolute top-2 right-2 w-4 h-4 bg-[#D4AF37] rounded-full flex items-center justify-center">
                  <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><path d="M20 6L9 17l-5-5" /></svg>
                </div>
              )}
            </button>
          )}

          {/* Pickup Card */}
          <button
            type="button"
            onClick={() => setOrderType('pickup')}
            className={`relative flex flex-col items-center p-6 rounded-[24px] border-2 transition-all duration-300 ${
              orderType === 'pickup' 
                ? 'border-[#D4AF37] bg-[#FFFBEA] shadow-md scale-[1.02]' 
                : 'border-[#F3F4F6] bg-[#F9FAFB] hover:border-[#16a34a] hover:bg-white'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
              orderType === 'pickup' ? 'bg-[#D4AF37] text-white' : 'bg-white text-[#16a34a]'
            }`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
            </div>
              <span className="font-black text-[#16a34a] text-sm uppercase mb-1">Pickup</span>
            <p className="text-[10px] text-gray-500 font-bold uppercase text-center">At restaurant</p>
            {orderType === 'pickup' && (
                <div className="absolute top-2 right-2 w-4 h-4 bg-[#D4AF37] rounded-full flex items-center justify-center">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><path d="M20 6L9 17l-5-5" /></svg>
              </div>
            )}
          </button>

          {/* Dine-in Card */}
          <button
            type="button"
            onClick={() => setOrderType('dine-in')}
            className={`relative flex flex-col items-center p-6 rounded-[24px] border-2 transition-all duration-300 ${
              orderType === 'dine-in' 
                ? 'border-[#D4AF37] bg-[#FFFBEA] shadow-md scale-[1.02]' 
                : 'border-[#F3F4F6] bg-[#F9FAFB] hover:border-[#16a34a] hover:bg-white'
            }`}
          >
            <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 transition-colors ${
              orderType === 'dine-in' ? 'bg-[#D4AF37] text-white' : 'bg-white text-[#16a34a]'
            }`}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path d="M12 2v20M2 12h20" stroke="none" />
                <circle cx="12" cy="12" r="10" />
                <path d="M8 12h8" />
              </svg>
            </div>
              <span className="font-black text-[#16a34a] text-sm uppercase mb-1">Dine In</span>
            <p className="text-[10px] text-gray-500 font-bold uppercase text-center">Eat inside</p>
            {orderType === 'dine-in' && (
                <div className="absolute top-2 right-2 w-4 h-4 bg-[#D4AF37] rounded-full flex items-center justify-center">
                <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="4"><path d="M20 6L9 17l-5-5" /></svg>
              </div>
            )}
          </button>
        </div>

        {/* Delivery unavailable message */}
        {!deliveryFeatureEnabled && !configLoading && (
          <div className="mt-6 rounded-2xl border-2 border-amber-500/20 bg-amber-50/50 px-5 py-4 flex items-center gap-4">
            <span className="text-2xl">⚠️</span>
            <p className="text-xs text-amber-800 font-black uppercase tracking-wider">
              Delivery is currently unavailable for this restaurant.
            </p>
          </div>
        )}
        <input type="hidden" name="orderType" value={orderType} />
      </div>

      <div className="bg-white shadow-[0_20px_50px_rgba(0,0,0,0.04)] rounded-[32px] p-6 sm:p-10 border border-[#F3F4F6]">
        {/* Row 1: Name & Phone */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8 mb-8">
          <div>
            <label htmlFor="customerName" className={labelClass}>
              Your Full Name <span className="text-[#D4AF37] ml-1">*</span>
            </label>
            <input
              type="text"
              name="customerName"
              id="customerName"
              placeholder="E.g. John Doe"
              required
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phone" className={labelClass}>
              Phone Number <span className="text-[#D4AF37] ml-1">*</span>
            </label>
            <input
              type="tel"
              name="phone"
              id="phone"
              placeholder="+233 XXX XXX XXXX"
              required
              className={inputClass}
            />
          </div>
        </div>

        {/* Row 2: Email */}
        <div className="mb-8">
          <label htmlFor="email" className={labelClass}>
            Email Address <span className="text-[#D4AF37] ml-1">*</span>
          </label>
          <input
            type="email"
            name="email"
            id="email"
            placeholder="john@example.com"
            required
            className={inputClass}
          />
        </div>

        {/* Delivery Specific Fields */}
        {orderType === 'delivery' && (deliveryFeatureEnabled || configLoading) && (
          <>
            {locationPickerEnabled && (
              <div className="mb-8">
                <label className={labelClass}>
                  MAP LOCATION <span className="text-[#D4AF37] ml-1">*</span>
                </label>
                <div className="rounded-[28px] border-2 border-[#F3F4F6]">
                  <MapLocationPicker
                    onLocationSelect={handleLocationSelect}
                    initialAddress={addressValue}
                    branchLocation={branchCoordinates}
                  />
                </div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-4 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#D4AF37]"></span>
                    Pick your exact house location for accurate delivery
                </p>
              </div>
            )}

            <div className="mb-8">
              <label htmlFor="location" className={labelClass}>
                Digital Address / Code <span className="text-[#D4AF37] ml-1">*</span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  name="location"
                  id="location"
                  value={addressValue}
                  onChange={() => {}}
                  placeholder="Tap the map above..."
                  required={true}
                  readOnly={true}
                  className={`${inputClass} !bg-[#F9FAFB] cursor-not-allowed border-dashed`}
                />
                <div className="absolute right-5 top-1/2 -translate-y-1/2">
                   <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9CA3AF" strokeWidth="2.5"><path d="M12 22s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 8.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
                </div>
              </div>
              
              {branchCoordinates && deliveryDistanceKm !== null && locationPickerEnabled && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                   <div className="bg-[#16a34a] p-4 rounded-2xl flex flex-col justify-center">
                      <span className="text-[9px] font-black text-white/50 uppercase tracking-widest">DRIVING DISTANCE</span>
                      <p className="text-xl font-black text-white">{deliveryDistanceKm.toFixed(2)} km</p>
                   </div>
                   <div className="bg-[#16a34a] p-4 rounded-2xl flex flex-col justify-center border-l-4 border-l-[#D4AF37]">
                      <span className="text-[9px] font-black text-white/50 uppercase tracking-widest">EST. DELIVERY FEE</span>
                      <p className="text-xl font-black text-white">GHC {deliveryFee.toFixed(2)}</p>
                   </div>
                </div>
              )}
            </div>
          </>
        )}

        {/* Row 3: Preparation Time & Instructions */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 sm:gap-8">
          <div>
            <label htmlFor="preparationTime" className={labelClass}>
              Desired READY TIME
            </label>
            <div className="relative">
              <select
                name="preparationTime"
                id="preparationTime"
                value={preparationTime}
                onChange={(e) => setPreparationTime(e.target.value)}
                className={`${inputClass} appearance-none cursor-pointer`}
              >
                <option value="15">15 minutes</option>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">1 hour</option>
                <option value="90">1 hour 30 minutes</option>
                <option value="120">2 hours</option>
              </select>
              <div className="absolute right-5 top-1/2 -translate-y-1/2 pointer-events-none">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16a34a" strokeWidth="3"><path d="M6 9l6 6 6-6"/></svg>
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <p className="text-[10px] font-black text-gray-500 uppercase tracking-widest">
                    Estimate: <span className="text-[#16a34a]">{eta}</span>
                </p>
            </div>
          </div>

          <div>
            <label htmlFor="deliveryNotes" className={labelClass}>
              Special Instructions
            </label>
            <textarea
              name="deliveryNotes"
              id="deliveryNotes"
              rows={3}
              placeholder="E.g. Extra spicy, leave at gate, etc."
              className={`${inputClass} resize-none !h-[62px] py-4`}
            />
          </div>
        </div>

        {/* Hidden inputs for API persistence */}
        <input type="hidden" name="eta" value={eta} />
        <input type="hidden" name="deliveryFee" value={deliveryFee} />
        <input type="hidden" name="deliveryDistanceKm" value={deliveryDistanceKm ?? ''} />
        <input type="hidden" name="gpsLatitude" value={mapLatitude ?? ''} />
        <input type="hidden" name="gpsLongitude" value={mapLongitude ?? ''} />
        <input type="hidden" name="gpsAccuracy" value="" />
        <input type="hidden" name="gpsTimestamp" value={mapLatitude ? new Date().toISOString() : ''} />
        {orderType !== 'delivery' && (
          <input type="hidden" name="location" value={`N/A - ${orderType === 'pickup' ? 'PICKUP' : 'DINE-IN'}`} />
        )}
      </div>
    </div>
  );
};

export default Billing;
