"use client";
import React, { useState, useMemo, Suspense, useCallback } from "react";
import dynamic from "next/dynamic";
import { useBranch } from "@/app/context/BranchContext";
import GPSAddress from "./GPSAddress";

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

const Billing = ({ onVoucherApplied }: { onVoucherApplied?: (discount: number) => void }) => {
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
  
  // GPS coordinates state
  const [gpsCoordinates, setGpsCoordinates] = useState<{
    latitude: number;
    longitude: number;
    accuracy: number;
    timestamp: string;
  } | null>(null);

  const branchCoordinates = useMemo(() => {
    return parseGpsLocation(selectedBranch?.contactInfo?.gpsLocation);
  }, [selectedBranch?.contactInfo?.gpsLocation]);

  // GPS coordinates handler
  const handleGPSUpdate = useCallback((gps: { latitude: number; longitude: number; accuracy: number; timestamp: string } | null) => {
    setGpsCoordinates(gps);
    console.log('GPS coordinates updated:', gps);
  }, []);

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
    console.log("Location selected:", address);
    setAddressValue(address);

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

    // Also update the hidden input
    const locationInput = document.getElementById('location') as HTMLInputElement;
    if (locationInput) {
      locationInput.value = address;
    }
  }, [branchCoordinates, deliveryBasePrice, deliveryPricePerKm]);

  return (
    <div className="mt-6 sm:mt-9">
      <h2 className="font-bold text-dark text-xl sm:text-2xl mb-5 sm:mb-6" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
        Order Type & Contact Information
      </h2>

      {/* Order Type Selection */}
      <div className="bg-white shadow-xl rounded-2xl p-5 sm:p-6 lg:p-8.5 border border-gray-100 mb-5 sm:mb-6">
        <label className="block mb-5 font-semibold text-dark text-sm sm:text-base">
          How would you like to receive your order? <span className="text-red-600">*</span>
        </label>
        
        <div className="space-y-3">
          {/* Delivery Radio - Only show if delivery is enabled (API compliance) */}
          {deliveryFeatureEnabled && !configLoading && (
            <div className="flex items-center">
              <input
                type="radio"
                id="delivery"
                name="orderType"
                value="delivery"
                checked={orderType === 'delivery'}
                onChange={() => setOrderType('delivery')}
                className="w-5 h-5 text-gold-crayola border-gray-300 cursor-pointer"
                style={{ accentColor: 'var(--gold-crayola)' }}
              />
              <label htmlFor="delivery" className="ml-3 cursor-pointer flex-1">
                <span className="font-semibold text-dark">Delivery</span>
                <p className="text-sm text-gray-600">Order will be delivered to your address</p>
              </label>
            </div>
          )}

          {/* Delivery unavailable message */}
          {!deliveryFeatureEnabled && !configLoading && (
            <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 mb-3">
              <p className="text-sm text-amber-800 font-semibold">
                📍 Delivery Not Available
              </p>
            </div>
          )}

          {/* Pickup Radio */}
          <div className="flex items-center">
            <input
              type="radio"
              id="pickup"
              name="orderType"
              value="pickup"
              checked={orderType === 'pickup'}
              onChange={() => setOrderType('pickup')}
              className="w-5 h-5 text-gold-crayola border-gray-300 cursor-pointer"
              style={{ accentColor: 'var(--gold-crayola)' }}
            />
            <label htmlFor="pickup" className="ml-3 cursor-pointer flex-1">
              <span className="font-semibold text-dark">Pickup</span>
              <p className="text-sm text-gray-600">You will pick up your order from the restaurant</p>
            </label>
          </div>

          {/* Dine In Radio */}
          <div className="flex items-center">
            <input
              type="radio"
              id="dine-in"
              name="orderType"
              value="dine-in"
              checked={orderType === 'dine-in'}
              onChange={() => setOrderType('dine-in')}
              className="w-5 h-5 text-gold-crayola border-gray-300 cursor-pointer"
              style={{ accentColor: 'var(--gold-crayola)' }}
            />
            <label htmlFor="dine-in" className="ml-3 cursor-pointer flex-1">
              <span className="font-semibold text-dark">Dine In</span>
              <p className="text-sm text-gray-600">You will eat at the restaurant</p>
            </label>
          </div>
        </div>
        <input type="hidden" name="orderType" value={orderType} />
      </div>

      <div className="bg-white shadow-xl rounded-2xl p-5 sm:p-6 lg:p-8.5 border border-gray-100">
        <div className="mb-5 sm:mb-6">
          <label htmlFor="customerName" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Full Name <span className="text-red-600">*</span>
          </label>

          <input
            type="text"
            name="customerName"
            id="customerName"
            placeholder="Enter your full name"
            required
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          />
        </div>

        <div className="mb-5 sm:mb-6">
          <label htmlFor="phone" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Phone Number <span className="text-red-600">*</span>
          </label>

          <input
            type="tel"
            name="phone"
            id="phone"
            placeholder="+233 XXX XXX XXXX"
            required
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          />
        </div>

        <div className="mb-5 sm:mb-6">
          <label htmlFor="email" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Email Address <span className="text-red-600">*</span>
          </label>

          <input
            type="email"
            name="email"
            id="email"
            placeholder="your.email@example.com"
            required
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          />
        </div>

        {/* Map Location Picker and Address Section - Only show for delivery orders */}
        {orderType === 'delivery' && (deliveryFeatureEnabled || configLoading) && (
          <>
            {/* Map Location Picker - Moved after email field */}
            {locationPickerEnabled && (
              <div className="mb-5 sm:mb-6">
                <label className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
                  Select Your Location <span className="text-red-600">*</span>
                </label>
                <MapLocationPicker
                  onLocationSelect={handleLocationSelect}
                  initialAddress={addressValue}
                  branchLocation={branchCoordinates}
                />
                <p className="text-xs sm:text-sm text-dark-4 mt-2">
                  Pick your exact building/house location on the map for accurate delivery
                </p>
              </div>
            )}

            <div className="mb-5 sm:mb-6">
              <label htmlFor="location" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
                Address <span className="text-red-600">*</span>
              </label>

              <input
                type="text"
                name="location"
                id="location"
                value={addressValue}
                onChange={(e) => {
                  // Address is read-only to prevent delivery fee manipulation
                  // Users must use the map to select their exact location
                }}
                placeholder="Your delivery address"
                required={true}
                readOnly={true}
                className="rounded-xl border-2 border-gray-300 bg-gray-100 placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none text-sm sm:text-base cursor-not-allowed text-gray-600"
                onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
                onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
              />
              <p className="text-xs sm:text-sm text-blue-600 mt-2 font-medium">
                📍 <strong>Address from your map pin.</strong> Includes a digital code (Plus Code or GhanaPost GPS) for precise delivery. To change, tap a different spot on the map.
              </p>              <p className="text-xs text-gray-600 mt-1">
                💡 <strong>Need to add building details?</strong> Use the "Special Instructions" field below.
              </p>
              {!branchCoordinates && (
                <p className="text-xs sm:text-sm text-amber-600 mt-2 font-medium">
                  Note: Delivery distance calculation is unavailable, but delivery is still available.
                </p>
              )}

              {!locationPickerEnabled && (
                <div className="mt-3">
                  <p className="text-xs sm:text-sm text-blue-600 mt-2 font-medium">
                    Please provide your complete delivery address in the text field above.
                  </p>
                  {deliveryBasePrice === 0 && (
                    <div className="mt-2 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
                      <p className="text-sm text-green-800 font-semibold">
                        ✨ Free Delivery Available
                      </p>
                      <p className="text-xs text-green-700">
                        No additional charges for delivery to your location
                      </p>
                    </div>
                  )}
                </div>
              )}

              {branchCoordinates && deliveryDistanceKm !== null && locationPickerEnabled && (
                <div className="mt-3 rounded-lg border border-green-200 bg-green-50 px-4 py-3">
                  <p className="text-sm text-green-800 font-semibold">
                    Delivery distance: {deliveryDistanceKm.toFixed(2)} km
                  </p>
                  <p className="text-sm text-green-800 font-semibold">
                    Delivery fee: GHC {deliveryFee.toFixed(2)}
                  </p>
                  {deliveryEtaMin !== null && (
                    <p className="text-sm text-green-800 font-semibold">
                      Estimated trip time: {deliveryEtaMin} min
                    </p>
                  )}
            </div>
          )}

          {locationPickerEnabled && branchCoordinates && deliveryDistanceKm === null && (
            <p className="text-xs sm:text-sm text-amber-700 mt-2 font-medium">
              Pick your location from the map to calculate delivery fee automatically.
            </p>
          )}

          <input
            type="hidden"
            name="deliveryFee"
            value={deliveryFee}
          />
          <input
            type="hidden"
            name="deliveryDistanceKm"
            value={deliveryDistanceKm !== null ? deliveryDistanceKm : ''}
          />          
          {/* Hidden GPS fields */}
          <input
            type="hidden"
            name="gpsLatitude"
            value={gpsCoordinates?.latitude || ''}
          />
          <input
            type="hidden"
            name="gpsLongitude"
            value={gpsCoordinates?.longitude || ''}
          />
          <input
            type="hidden"
            name="gpsAccuracy"
            value={gpsCoordinates?.accuracy || ''}
          />
          <input
            type="hidden"
            name="gpsTimestamp"
            value={gpsCoordinates?.timestamp || ''}
          />
            </div>

            {/* Silent GPS Capture - No UI shown */}
            <GPSAddress
              onGPSUpdate={handleGPSUpdate}
              disabled={false}
              silent={true}
            />
          </>
        )}

        {/* For pickup and dine-in orders, ensure address is not required */}
        {orderType !== 'delivery' && (
          <input type="hidden" name="location" value={`N/A - ${orderType === 'pickup' ? 'Customer pickup' : 'Dine-in'}`} />
        )}

        <div className="mb-5 sm:mb-6">
          <label htmlFor="preparationTime" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            When should your order be ready?
          </label>

          <select
            name="preparationTime"
            id="preparationTime"
            value={preparationTime}
            onChange={(e) => setPreparationTime(e.target.value)}
            className="rounded-xl border-2 border-gray-300 bg-white w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base cursor-pointer"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          >
            <option value="15">15 minutes</option>
            <option value="30">30 minutes</option>
            <option value="45">45 minutes</option>
            <option value="60">1 hour</option>
            <option value="90">1 hour 30 minutes</option>
            <option value="120">2 hours</option>
            <option value="150">2 hours 30 minutes</option>
            <option value="180">3 hours</option>
          </select>
          <p className="text-xs sm:text-sm text-dark-4 mt-2">
            Expected delivery time: <span className="font-semibold text-dark">{eta}</span>
          </p>
          <input type="hidden" name="eta" value={eta} />
        </div>

        <div className="mb-5 sm:mb-6">
          <label htmlFor="deliveryNotes" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Special Instructions (Optional)
          </label>
          <textarea
            name="deliveryNotes"
            id="deliveryNotes"
            rows={3}
            placeholder="Any special requests or instructions for your order..."
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base resize-none"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          />
        </div>
      </div>
    </div>
  );
};

export default Billing;
