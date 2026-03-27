"use client";
import React, { useState, Suspense, useCallback } from "react";
import dynamic from "next/dynamic";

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
      // Reverse geocode coordinates to get detailed address
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1`
      );
      const data = await response.json();
      
      // Build a more descriptive address with area context
      const addressParts: string[] = [];
      const addr = data.address;
      
      // Add house number and street
      if (addr?.house_number && addr?.road) {
        addressParts.push(`${addr.house_number} ${addr.road}`);
      } else if (addr?.road) {
        addressParts.push(addr.road);
      }
      
      // Add area/neighborhood context for better location identification
      if (addr?.neighbourhood) {
        addressParts.push(addr.neighbourhood);
      } else if (addr?.suburb) {
        addressParts.push(addr.suburb);
      } else if (addr?.quarter) {
        addressParts.push(addr.quarter);
      }
      
      // Add city/town for additional context
      if (addr?.city) {
        addressParts.push(addr.city);
      } else if (addr?.town) {
        addressParts.push(addr.town);
      } else if (addr?.village) {
        addressParts.push(addr.village);
      }
      
      // Create descriptive address or fallback
      const address = addressParts.length > 0 
        ? addressParts.join(', ')
        : data.display_name?.split(',').slice(0, 3).join(', ') || `Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`;
      
      console.log("Detailed address from map:", address);
      console.log("Address components:", addr);
      onLocationSelect(address, lat, lng, routeMeta);
    } catch (error) {
      console.error("Error fetching address:", error);
      onLocationSelect(`Location: ${lat.toFixed(4)}, ${lng.toFixed(4)}`, lat, lng, routeMeta);
    } finally {
      setIsLoading(false);
    }
  }, [onLocationSelect]);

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
        {showMap ? "Close Map" : "Pick Location from Map"}
      </button>

      {showMap && (
        <div className="border-2 border-gray-300 rounded-xl overflow-hidden">
          <Suspense fallback={<div className="h-80 bg-gray-100 flex items-center justify-center">Loading map...</div>}>
            <LeafletMap onLocationSelect={handleLocationSelect} branchLocation={branchLocation} />
          </Suspense>
          <div className="p-4 bg-gray-50 border-t border-gray-300">
            <p className="text-xs sm:text-sm text-dark font-medium">
              <strong>Click on the map</strong> to select your exact delivery location. The system will automatically generate a detailed address including area and neighborhood information.
            </p>
            <p className="text-xs text-gray-600 mt-2">
              💡 Tip: Make sure to also provide additional details like nearby landmarks or building descriptions in the address field above.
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
