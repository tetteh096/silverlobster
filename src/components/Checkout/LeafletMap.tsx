"use client";
import React, { useEffect, useRef, useState } from "react";

interface LeafletMapProps {
  onLocationSelect: (lat: number, lng: number) => void;
}

const LeafletMap = ({ onLocationSelect }: LeafletMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);

  // Load Leaflet CSS on component mount
  useEffect(() => {
    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    document.head.appendChild(link);
    return () => {
      document.head.removeChild(link);
    };
  }, []);

  useEffect(() => {
    // Get user's current location if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("User location found:", position.coords);
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("Geolocation error, using fallback:", error);
          // Fallback to Accra, Ghana if geolocation fails
          setUserLocation({ lat: 5.6037, lng: -0.187 });
        }
      );
    } else {
      console.warn("Geolocation not supported, using fallback");
      // Fallback to Accra, Ghana
      setUserLocation({ lat: 5.6037, lng: -0.187 });
    }
  }, []);

  useEffect(() => {
    if (!userLocation || !mapContainer.current) return;

    // Check if map already exists
    if (mapInstance.current) {
      console.log("Map already initialized, skipping...");
      return;
    }

    // Dynamically import Leaflet to avoid SSR issues
    Promise.all([
      import("leaflet"),
    ]).then(([L]) => {
      // Double-check map doesn't already exist
      if (mapInstance.current) {
        console.log("Map initialized during promise, skipping...");
        return;
      }

      // Initialize map
      const map = L.map(mapContainer.current).setView(
        [userLocation.lat, userLocation.lng],
        13
      );

      // Add tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstance.current = map;

      // Add initial marker at user location
      markerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        title: "Your location",
      })
        .addTo(map)
        .bindPopup("Your current location");

      // Handle map clicks
      map.on("click", (e: any) => {
        const { lat, lng } = e.latlng;

        // Remove old marker
        if (markerRef.current) {
          map.removeLayer(markerRef.current);
        }

        // Add new marker
        markerRef.current = L.marker([lat, lng], {
          title: "Selected location",
        })
          .addTo(map)
          .bindPopup("Selected location")
          .openPopup();

        // Trigger callback
        onLocationSelect(lat, lng);
      });
    }).catch((error) => {
      console.error("Error loading Leaflet:", error);
    });

    // Cleanup function
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerRef.current = null;
      }
    };
  }, [userLocation, onLocationSelect]);

  return (
    <div
      ref={mapContainer}
      className="h-80 w-full"
      style={{ zIndex: 10 }}
    />
  );
};

export default LeafletMap;
