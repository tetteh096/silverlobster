"use client";
import React, { useState, useEffect, useCallback } from "react";

interface GPSCoordinates {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: string;
}

interface GPSAddressProps {
  onGPSUpdate: (gps: GPSCoordinates | null) => void;
  disabled?: boolean;
  className?: string;
  silent?: boolean; // New prop for silent background capture
}

export default function GPSAddress({ onGPSUpdate, disabled, className, silent = false }: GPSAddressProps) {
  const [gpsStatus, setGpsStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [gpsData, setGpsData] = useState<GPSCoordinates | null>(null);
  const [errorMessage, setErrorMessage] = useState<string>('');

  const getCurrentPosition = useCallback(() => {
    if (!navigator.geolocation) {
      setGpsStatus('error');
      setErrorMessage('GPS/Location services are not supported by this browser');
      if (silent) onGPSUpdate(null); // Silently fail if GPS not supported
      return;
    }

    setGpsStatus('loading');
    setErrorMessage('');

    const options = {
      enableHighAccuracy: true,
      timeout: 15000, // 15 seconds for background capture
      maximumAge: 300000 // 5 minutes for background capture
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const gpsCoordinates: GPSCoordinates = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: new Date().toISOString()
        };
        
        setGpsData(gpsCoordinates);
        setGpsStatus('success');
        onGPSUpdate(gpsCoordinates);
        
        console.log('GPS coordinates captured:', gpsCoordinates);
      },
      (error) => {
        setGpsStatus('error');
        
        let message = '';
        switch (error.code) {
          case error.PERMISSION_DENIED:
            message = 'Location access denied by user. Please allow location access and try again.';
            break;
          case error.POSITION_UNAVAILABLE:
            message = 'Location information is unavailable. Please try again.';
            break;
          case error.TIMEOUT:
            message = 'Location request timed out. Please try again.';
            break;
          default:
            message = 'An unknown error occurred while retrieving location.';
            break;
        }
        
        setErrorMessage(message);
        onGPSUpdate(null);
        if (!silent) {
          console.error('GPS error:', error);
        }
      },
      options
    );
  }, [onGPSUpdate, silent]);

  // Automatically capture GPS in silent mode when component mounts
  useEffect(() => {
    if (silent && !disabled && gpsStatus === 'idle') {
      getCurrentPosition();
    }
  }, [silent, disabled, gpsStatus, getCurrentPosition]);

  const clearGPS = useCallback(() => {
    setGpsData(null);
    setGpsStatus('idle');
    setErrorMessage('');
    onGPSUpdate(null);
  }, [onGPSUpdate]);

  const formatCoordinates = (lat: number, lng: number) => {
    return `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
  };

  const formatAccuracy = (accuracy: number) => {
    return accuracy < 1000 ? `±${Math.round(accuracy)}m` : `±${(accuracy / 1000).toFixed(1)}km`;
  };

  // Return nothing if silent mode - component works in background
  if (silent) {
    return null;
  }

  return (
    <div className={`space-y-4 ${className || ''}`}>
      <div className="flex items-center justify-between">
        <label className="block text-sm font-medium text-gray-900">
          GPS Address 📍
        </label>
        {gpsData && (
          <button
            type="button"
            onClick={clearGPS}
            className="text-sm text-red-600 hover:text-red-700"
            disabled={disabled}
          >
            Clear GPS
          </button>
        )}
      </div>

      {!gpsData ? (
        <div className="space-y-3">
          <button
            type="button"
            onClick={getCurrentPosition}
            disabled={disabled || gpsStatus === 'loading'}
            className={`w-full flex items-center justify-center px-4 py-3 border border-gray-300 rounded-md text-sm font-medium
              ${gpsStatus === 'loading' 
                ? 'bg-gray-100 text-gray-600 cursor-not-allowed' 
                : 'bg-white text-gray-700 hover:bg-gray-50 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }
              ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {gpsStatus === 'loading' ? (
              <>
                <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-gray-600" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"></path>
                </svg>
                Getting your location...
              </>
            ) : (
              <>
                📍 Get My Current GPS Location
              </>
            )}
          </button>

          <p className="text-xs text-gray-500 text-center">
            This will capture your precise GPS coordinates for accurate delivery
          </p>
        </div>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-md p-4 space-y-2">
          <div className="flex items-center space-x-2">
            <span className="text-green-600 font-medium">✓ GPS Location Captured</span>
          </div>
          
          <div className="space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Coordinates:</span>
              <span className="font-mono text-gray-900">
                {formatCoordinates(gpsData.latitude, gpsData.longitude)}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Accuracy:</span>
              <span className="text-gray-900">{formatAccuracy(gpsData.accuracy)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Captured:</span>
              <span className="text-gray-900">
                {new Date(gpsData.timestamp).toLocaleTimeString()}
              </span>
            </div>
          </div>

          <div className="pt-2">
            <a
              href={`https://www.google.com/maps?q=${gpsData.latitude},${gpsData.longitude}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-600 hover:text-blue-700 text-sm underline"
            >
              📍 View on Google Maps
            </a>
          </div>
        </div>
      )}

      {gpsStatus === 'error' && errorMessage && (
        <div className="bg-red-50 border border-red-200 rounded-md p-3">
          <p className="text-red-700 text-sm">{errorMessage}</p>
          <button
            type="button"
            onClick={getCurrentPosition}
            className="mt-2 text-red-600 hover:text-red-700 text-sm underline"
            disabled={disabled}
          >
            Try Again
          </button>
        </div>
      )}
    </div>
  );
}