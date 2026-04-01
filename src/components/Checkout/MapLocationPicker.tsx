"use client";
import React, { useState, Suspense, useCallback, useRef, useEffect } from "react";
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
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<Array<{ display_name: string; lat: string; lon: string }>>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [searchLocation, setSearchLocation] = useState<{ lat: number; lng: number; _ts: number } | null>(null);
  const searchTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Close search results when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowResults(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Debounced search using Nominatim
  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    if (searchTimeoutRef.current) clearTimeout(searchTimeoutRef.current);

    if (value.trim().length < 3) {
      setSearchResults([]);
      setShowResults(false);
      return;
    }

    setIsSearching(true);
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(value)}&countrycodes=gh&limit=6&addressdetails=1`
        );
        if (!res.ok) throw new Error('Search failed');
        const data = await res.json();
        setSearchResults(data);
        setShowResults(data.length > 0);
      } catch (err) {
        console.error('Location search failed:', err);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    }, 400);
  };

  const handleSearchSelect = (result: { display_name: string; lat: string; lon: string }) => {
    const lat = parseFloat(result.lat);
    const lng = parseFloat(result.lon);
    setSearchQuery(result.display_name.split(',').slice(0, 2).join(','));
    setShowResults(false);
    setSearchResults([]);

    // Open map if not already open
    if (!showMap) setShowMap(true);

    // Set the search location which triggers LeafletMap to fly there
    setSearchLocation({ lat, lng, _ts: Date.now() });
  };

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
      // Use coordinates instead of hardcoded city name
      const plusCode = generatePlusCode(lat, lng);
      onLocationSelect(`${plusCode} (${lat.toFixed(6)}, ${lng.toFixed(6)})`, lat, lng, routeMeta);
    } finally {
      setIsLoading(false);
    }
  }, [onLocationSelect]);

  // Words that indicate district/admin-level data — never useful alone for delivery
  const isDistrictLevel = (name: string): boolean =>
    /\b(metropolitan|municipality|municipal|district|assembly|region|greater)\b/i.test(name);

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
      return `${plusCode} (${lat.toFixed(6)}, ${lng.toFixed(6)})`;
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
    const city = addr.city || addr.town || addr.village || addr.state || '';
    if (city && !parts.some(p => p.toLowerCase() === city.toLowerCase())) {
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

    // ── 7. Always append GPS coordinates for visibility ──
    parts.push(`GPS: ${lat.toFixed(6)}, ${lng.toFixed(6)}`);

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
      {/* Location Search */}
      <div ref={searchContainerRef} className="relative">
        <label className="block mb-1.5 text-sm font-medium text-gray-700">
          Search for your location
        </label>
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearchChange(e.target.value)}
            onFocus={() => { if (searchResults.length > 0) setShowResults(true); }}
            placeholder="Type area, street, or landmark (e.g. Ahodwo, Kumasi)"
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-gray-400 w-full py-3 px-4 pr-10 outline-none duration-200 focus:border-[var(--gold-crayola)] focus:shadow-lg text-sm"
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2">
            {isSearching ? (
              <svg className="animate-spin h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
            ) : (
              <svg className="h-5 w-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            )}
          </div>
        </div>

        {/* Search Results Dropdown */}
        {showResults && searchResults.length > 0 && (
          <div className="absolute z-50 w-full mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-xl max-h-60 overflow-y-auto">
            {searchResults.map((result, index) => (
              <button
                key={index}
                type="button"
                onClick={() => handleSearchSelect(result)}
                className="w-full text-left px-4 py-3 hover:bg-amber-50 transition-colors border-b border-gray-100 last:border-b-0 text-sm"
              >
                <div className="flex items-start gap-2">
                  <svg className="w-4 h-4 text-gray-500 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-gray-800 leading-snug">{result.display_name}</span>
                </div>
              </button>
            ))}
          </div>
        )}

        {searchQuery.length >= 3 && !isSearching && searchResults.length === 0 && showResults && (
          <div className="absolute z-50 w-full mt-1 bg-white border-2 border-gray-200 rounded-xl shadow-xl p-4">
            <p className="text-sm text-gray-500 text-center">No locations found. Try a different search term.</p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-3 text-xs text-gray-500">
        <div className="flex-1 border-t border-gray-200" />
        <span>or pick directly on the map</span>
        <div className="flex-1 border-t border-gray-200" />
      </div>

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
            <LeafletMap onLocationSelect={handleLocationSelect} branchLocation={branchLocation} searchLocation={searchLocation} />
          </Suspense>
          <div className="p-4 bg-gray-50 border-t border-gray-300">
            <p className="text-xs sm:text-sm text-dark font-medium">
              🎯 <strong>Your current location is auto-detected</strong> when GPS is available. Click or search to set a different delivery location.
            </p>
            <p className="text-xs text-gray-600 mt-2">
              💡 <strong>Tip:</strong> You can drag the marker to fine-tune your exact delivery spot.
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
