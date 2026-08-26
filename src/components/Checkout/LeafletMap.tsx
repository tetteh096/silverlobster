"use client";
import React, { useEffect, useRef, useState } from "react";

interface LeafletMapProps {
  onLocationSelect: (
    lat: number,
    lng: number,
    routeMeta?: { distanceKm?: number; durationMin?: number }
  ) => void;
  branchLocation?: { lat: number; lng: number } | null;
  /** When set, map flies to this location and places a marker. Include _ts for uniqueness. */
  searchLocation?: { lat: number; lng: number; _ts?: number } | null;
}

const LeafletMap = ({ onLocationSelect, branchLocation, searchLocation }: LeafletMapProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapInstance = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const branchMarkerRef = useRef<any>(null);
  const routeLayerRef = useRef<any>(null);
  const leafletRef = useRef<any>(null);
  const onLocationSelectRef = useRef(onLocationSelect);
  const searchLocationRef = useRef(searchLocation);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isInitialLocationSet, setIsInitialLocationSet] = useState(false);
  const [geoError, setGeoError] = useState(false);

  // Keep searchLocation ref in sync so map init can read it
  useEffect(() => {
    searchLocationRef.current = searchLocation;
  }, [searchLocation]);

  useEffect(() => {
    onLocationSelectRef.current = onLocationSelect;
  }, [onLocationSelect]);

  const drawRoute = async (
    L: any,
    map: any,
    from: { lat: number; lng: number },
    to: { lat: number; lng: number }
  ): Promise<{ distanceKm?: number; durationMin?: number }> => {
    if (routeLayerRef.current) {
      map.removeLayer(routeLayerRef.current);
      routeLayerRef.current = null;
    }

    const addLine = (points: [number, number][]) => {
      routeLayerRef.current = L.polyline(points, {
        color: "#c9a227",
        weight: 5,
        opacity: 0.85,
      }).addTo(map);
      map.fitBounds(routeLayerRef.current.getBounds(), { padding: [30, 30] });
    };

    try {
      const url = `https://router.project-osrm.org/route/v1/driving/${from.lng},${from.lat};${to.lng},${to.lat}?overview=full&geometries=geojson`;
      const res = await fetch(url);
      const data = await res.json();
      const route = data?.routes?.[0];
      const distanceKm = typeof route?.distance === "number" ? Number((route.distance / 1000).toFixed(2)) : undefined;
      const durationMin = typeof route?.duration === "number" ? Math.max(1, Math.round(route.duration / 60)) : undefined;
      const coordinates = data?.routes?.[0]?.geometry?.coordinates;
      if (Array.isArray(coordinates) && coordinates.length > 1) {
        const routePoints = coordinates.map((coord: [number, number]) => [coord[1], coord[0]] as [number, number]);
        addLine(routePoints);
        return { distanceKm, durationMin };
      }
    } catch (error) {
      console.warn("Failed to fetch routed path, using straight line", error);
    }

    addLine([
      [from.lat, from.lng],
      [to.lat, to.lng],
    ]);

    return {};
  };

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
    // Get user's current location when component mounts
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log("User location detected:", position.coords);
          setUserLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("Geolocation error:", error);
          setGeoError(true);
          // Use branch location as fallback if available, otherwise use Ghana center
          if (branchLocation) {
            setUserLocation({ lat: branchLocation.lat, lng: branchLocation.lng });
          } else {
            // Center of Ghana (not Accra specifically) - just to show the map
            setUserLocation({ lat: 7.9465, lng: -1.0232 });
          }
        },
        {
          enableHighAccuracy: false,
          timeout: 15000,
          maximumAge: 600000 // 10 minutes
        }
      );
    } else {
      console.warn("Geolocation not supported");
      setGeoError(true);
      if (branchLocation) {
        setUserLocation({ lat: branchLocation.lat, lng: branchLocation.lng });
      } else {
        setUserLocation({ lat: 7.9465, lng: -1.0232 });
      }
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
      leafletRef.current = L;
      // Double-check map doesn't already exist
      if (mapInstance.current) {
        console.log("Map initialized during promise, skipping...");
        return;
      }

      // Initialize map with higher zoom for better precision
      const map = L.map(mapContainer.current, { zoomControl: true }).setView(
        [userLocation.lat, userLocation.lng],
        16  // Higher zoom level for better precision
      );

      // Add tile layer
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      mapInstance.current = map;

      if (branchLocation) {
        branchMarkerRef.current = L.marker([branchLocation.lat, branchLocation.lng], {
          title: "Branch",
        })
          .addTo(map)
          .bindPopup("Branch location");

        map.fitBounds(
          L.latLngBounds([
            [branchLocation.lat, branchLocation.lng],
            [userLocation.lat, userLocation.lng],
          ]),
          { padding: [30, 30] }
        );
      }

      const setCustomerMarker = async (lat: number, lng: number, isInitial = false) => {
        if (markerRef.current) {
          map.removeLayer(markerRef.current);
        }

        markerRef.current = L.marker([lat, lng], {
          title: isInitial ? "Your current location" : "Selected delivery location",
          draggable: true,
        })
          .addTo(map)
          .bindPopup(isInitial ? "Your current location - Click elsewhere to change" : "Delivery location")
          .openPopup();

        markerRef.current.on("dragend", async () => {
          const dragged = markerRef.current.getLatLng();
          let routeMeta: { distanceKm?: number; durationMin?: number } = {};
          if (branchLocation) {
            routeMeta = await drawRoute(L, map, branchLocation, { lat: dragged.lat, lng: dragged.lng });
          }
          onLocationSelectRef.current(dragged.lat, dragged.lng, routeMeta);
        });

        let routeMeta: { distanceKm?: number; durationMin?: number } = {};
        if (branchLocation) {
          routeMeta = await drawRoute(L, map, branchLocation, { lat, lng });
        }

        onLocationSelectRef.current(lat, lng, routeMeta);
      };

      // Add initial marker at user location
      markerRef.current = L.marker([userLocation.lat, userLocation.lng], {
        title: "Your current location",
      })
        .addTo(map)
        .bindPopup(geoError ? "Search for your location or click on the map" : "Your current location");

      // If there's a pending search location, use that instead of GPS
      const pendingSearch = searchLocationRef.current;
      if (pendingSearch) {
        console.log("Map init: using pending search location instead of GPS", pendingSearch);
        const { lat: sLat, lng: sLng } = pendingSearch;
        map.flyTo([sLat, sLng], 17, { duration: 1.5 });
        setCustomerMarker(sLat, sLng, false);
        setIsInitialLocationSet(true);
      } else if (!geoError && !isInitialLocationSet) {
        // Only auto-select GPS location if no search is pending
        console.log("Setting initial delivery location at user's current location");
        setCustomerMarker(userLocation.lat, userLocation.lng, true);
        setIsInitialLocationSet(true);
      }

      // Handle map clicks to change location
      map.on("click", async (e: any) => {
        const { lat, lng } = e.latlng;
        await setCustomerMarker(lat, lng, false);
      });
    }).catch((error) => {
      console.error("Error loading Leaflet:", error);
    });

    // Cleanup function - reset initial location state when component unmounts
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
        markerRef.current = null;
        branchMarkerRef.current = null;
        routeLayerRef.current = null;
        leafletRef.current = null;
        setIsInitialLocationSet(false);
      }
    };
  }, [userLocation, branchLocation]);

  useEffect(() => {
    const map = mapInstance.current;
    const L = leafletRef.current;
    if (!map || !L) return;

    if (branchMarkerRef.current) {
      map.removeLayer(branchMarkerRef.current);
      branchMarkerRef.current = null;
    }

    if (!branchLocation) {
      if (routeLayerRef.current) {
        map.removeLayer(routeLayerRef.current);
        routeLayerRef.current = null;
      }
      return;
    }

    branchMarkerRef.current = L.marker([branchLocation.lat, branchLocation.lng], {
      title: "Branch",
    })
      .addTo(map)
      .bindPopup("Branch location");
  }, [branchLocation]);

  // Handle search location changes - fly to searched location and place marker
  useEffect(() => {
    const map = mapInstance.current;
    const L = leafletRef.current;
    if (!map || !L || !searchLocation) return;

    const { lat, lng } = searchLocation;
    console.log("Flying to searched location:", lat, lng);

    map.flyTo([lat, lng], 17, { duration: 1.5 });

    // Place/move marker
    if (markerRef.current) {
      map.removeLayer(markerRef.current);
    }

    markerRef.current = L.marker([lat, lng], {
      title: "Selected delivery location",
      draggable: true,
    })
      .addTo(map)
      .bindPopup("Selected delivery location")
      .openPopup();

    markerRef.current.on("dragend", async () => {
      const dragged = markerRef.current.getLatLng();
      let routeMeta: { distanceKm?: number; durationMin?: number } = {};
      if (branchLocation) {
        routeMeta = await drawRoute(L, map, branchLocation, { lat: dragged.lat, lng: dragged.lng });
      }
      onLocationSelectRef.current(dragged.lat, dragged.lng, routeMeta);
    });

    // Draw route and notify parent
    (async () => {
      let routeMeta: { distanceKm?: number; durationMin?: number } = {};
      if (branchLocation) {
        routeMeta = await drawRoute(L, map, branchLocation, { lat, lng });
      }
      onLocationSelectRef.current(lat, lng, routeMeta);
    })();
  }, [searchLocation, branchLocation]);

  return (
    <div
      ref={mapContainer}
      className="h-[60vh] min-h-[420px] max-h-[680px] w-full"
      style={{ zIndex: 10 }}
    />
  );
};

export default LeafletMap;
