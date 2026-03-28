"use client";
import React, { useState, Suspense, useCallback } from "react";
import dynamic from "next/dynamic";

/**
 * Generate a Google Plus Code (Open Location Code) from coordinates.
 * Plus Codes pinpoint ~14m×14m and work in Google Maps / Waze.
 * Riders paste the code and navigate straight to the customer.
 * Uses integer math to avoid floating-point precision drift.
 * Algorithm based on: https://github.com/google/open-location-code (Apache-2.0)
 */
const generatePlusCode = (lat: number, lng: number): string => {
  const ALPHABET = '23456789CFGHJMPQRVWX';
  // Integer resolution steps (multiplied by 8000 = 1/0.000125)
  const PAIR_RESOLUTIONS = [160000, 8000, 400, 20, 1];

  // Clamp
  lat = Math.min(90, Math.max(-90, lat));
  lng = Math.min(180, Math.max(-180, lng));
  if (lat === 90) lat = lat - 0.000125;

  // Convert to integer units (8000 units per degree) to avoid FP errors
  let latVal = Math.round((lat + 90) * 8000);
  let lngVal = Math.round((lng + 180) * 8000);

  let code = '';
  for (let i = 0; i < 5; i++) {
    const res = PAIR_RESOLUTIONS[i];

    const latDigit = Math.min(Math.floor(latVal / res), ALPHABET.length - 1);
    latVal -= latDigit * res;
    code += ALPHABET[latDigit];

    const lngDigit = Math.min(Math.floor(lngVal / res), ALPHABET.length - 1);
    lngVal -= lngDigit * res;
    code += ALPHABET[lngDigit];

    if (code.length === 8) code += '+';
  }

  return code;
};

// Dynamically import the Leaflet map component
const LeafletMap = dynamic(
  () => import("./LeafletMap"),
  { 
    ssr: false,
    loading: () => (
      <div className="h-80 bg-gray-100 rounded-xl flex items-center justify-center text-gray-600">
        Loading map...
      </div>
    )
  }
);

interface MapLocationPickerProps {
  onLocationSelect: (
    address: string,
    lat?: number,
    lng?: number,
    routeMeta?: { distanceKm?: number; durationMin?: number }
  ) => void;
  initialAddress?: string;
  branchLocation?: { lat: number; lng: number } | null;
}

const MapLocationPicker = ({ onLocationSelect, initialAddress, branchLocation }: MapLocationPickerProps) => {
  const [showMap, setShowMap] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleLocationSelect = useCallback(async (
    lat: number,
    lng: number,
    routeMeta?: { distanceKm?: number; durationMin?: number }
  ) => {
    setIsLoading(true);
    try {
      const address = await generateDeliveryAddress(lat, lng);
      console.log("Generated delivery address:", address);
      onLocationSelect(address, lat, lng, routeMeta);
    } catch (error) {
      console.error("Error generating address:", error);
      onLocationSelect(`Delivery Location, Accra`, lat, lng, routeMeta);
    } finally {
      setIsLoading(false);
    }
  }, [onLocationSelect]);

  // Words that indicate district/admin-level data — never useful alone for delivery
  const isDistrictLevel = (name: string): boolean =>
    /\b(metropolitan|municipality|municipal|district|assembly|region|greater)\b/i.test(name) ||
    /\baccra\b/i.test(name.replace(/,/g, ''));

  // Single Nominatim request (respects rate limit), but we extract more from display_name
  const generateDeliveryAddress = async (lat: number, lng: number): Promise<string> => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18&extratags=1&namedetails=1`
      );
      if (!response.ok) throw new Error('Nominatim request failed');
      const data = await response.json();

      console.log('Nominatim raw response:', {
        display_name: data.display_name,
        address: data.address,
        name: data.name,
      });

      return buildDeliveryAddress(data, lat, lng);
    } catch (error) {
      console.error('Geocoding failed:', error);
      const plusCode = generatePlusCode(lat, lng);
      return `${plusCode}, Accra`;
    }
  };

  const buildDeliveryAddress = (data: any, lat: number, lng: number): string => {
    const addr = data.address || {};
    const parts: string[] = [];

    // ── 1. GhanaPost GPS code — MOST precise identifier for delivery in Ghana ──
    // Format: "XX-000-0000" — pinpoints ~5m x 5m area
    const ghanaPostCode = addr.postcode;
    const isGhanaPostGPS = ghanaPostCode && /^[A-Z]{2}-\d{3}-\d{4}$/i.test(ghanaPostCode);

    // ── 2. Street / road name ──
    let hasStreet = false;
    if (addr.house_number && addr.road) {
      parts.push(`${addr.house_number} ${addr.road}`);
      hasStreet = true;
    } else if (addr.road) {
      parts.push(addr.road);
      hasStreet = true;
    }

    // ── 3. Nearby landmark / POI (only if no street) ──
    if (!hasStreet) {
      const poi =
        addr.amenity || addr.shop || addr.office || addr.tourism || addr.leisure ||
        (addr.building && addr.building !== 'yes' ? addr.building : null);
      if (poi) {
        parts.push(`Near ${poi}`);
      }
    }

    // ── 4. Neighborhood / suburb ──
    const neighborhood = extractNeighborhood(addr, data.display_name);
    if (neighborhood) {
      parts.push(neighborhood);
    }

    // ── 5. City ──
    const city = addr.city || addr.town || addr.village || 'Accra';
    if (!parts.some(p => p.toLowerCase() === city.toLowerCase())) {
      parts.push(city);
    }

    // ── 6. Precision guarantee: every address MUST have pinpoint precision ──
    // Check if we have enough specificity beyond just neighborhood + city
    const hasSpecific = hasStreet || parts.some(p => p.startsWith('Near '));

    if (isGhanaPostGPS) {
      // GhanaPost code is incredibly precise — always include it
      if (!hasSpecific) {
        parts.unshift(ghanaPostCode);
      } else {
        parts.push(ghanaPostCode);
      }
    } else {
      // No GhanaPost code — generate a Plus Code for pinpoint navigation
      // Riders can paste it into Google Maps / Waze to navigate directly
      const plusCode = generatePlusCode(lat, lng);
      parts.unshift(plusCode);
    }

    return Array.from(new Set(parts)).join(', ');
  };

  /**
   * Try every possible field for a neighborhood-level name.
   * If structured address fails, parse Nominatim's display_name
   * (comma-separated, ordered most-specific → least-specific).
   */
  const extractNeighborhood = (addr: any, displayName?: string): string | null => {
    // Candidate fields, ordered by specificity
    const candidates = [
      addr.neighbourhood,
      addr.quarter,
      addr.suburb,
      addr.residential,
      addr.hamlet,
      addr.village,
      addr.town,
      addr.city_district,
    ].filter(Boolean);

    // Pick the first candidate that isn't district-level junk
    for (const candidate of candidates) {
      if (!isDistrictLevel(candidate)) {
        return candidate;
      }
    }

    // Fallback: mine display_name for a usable neighborhood token
    if (displayName) {
      const tokens = displayName.split(',').map(t => t.trim());
      // Walk tokens from most-specific; skip the first (POI/road) and last 2 (region, country)
      // e.g. "Some Road, Teshie, Ledzokuku-Krowor Municipal, Greater Accra, Ghana"
      //        ^skip       ^want  ^skip                        ^skip         ^skip
      const useful = tokens.slice(1, -2); // drop road + country/region
      for (const token of useful) {
        if (!isDistrictLevel(token) && token.length > 1) {
          console.log('Neighborhood extracted from display_name:', token);
          return token;
        }
      }
    }

    return null;
  };

  return (
    <div className="space-y-3">      
      <button
        type="button"
        onClick={() => setShowMap(!showMap)}
        style={{ backgroundColor: 'var(--gold-crayola)', color: 'var(--text-dark)' }}
        className="w-full font-semibold py-3 px-4 rounded-lg transition-all duration-200 flex items-center justify-center gap-2 hover:shadow-lg active:scale-95"
      >
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
        </svg>
        {showMap ? "Close Map" : "Pick Location on Map"}
      </button>

      {showMap && (
        <div className="border-2 border-gray-300 rounded-xl overflow-hidden">
          <Suspense fallback={<div className="h-80 bg-gray-100 flex items-center justify-center">Loading map...</div>}>
            <LeafletMap onLocationSelect={handleLocationSelect} branchLocation={branchLocation} />
          </Suspense>
          <div className="p-4 bg-gray-50 border-t border-gray-300">
            <p className="text-xs sm:text-sm text-dark font-medium">
              🎯 <strong>Your current location is auto-detected</strong> and marked on the map. Click elsewhere if you want delivery to a different location.
            </p>
            <p className="text-xs text-gray-600 mt-2">
              💡 <strong>Tip:</strong> You can also drag the marker to fine-tune your exact delivery location.
            </p>
          </div>
        </div>
      )}

      {isLoading && (
        <div className="flex items-center justify-center gap-2 text-sm font-medium" style={{ color: 'var(--gold-crayola)' }}>
          <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Getting address...
        </div>
      )}
    </div>
  );
};

export default MapLocationPicker;
