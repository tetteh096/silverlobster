"use client";
import React, { useState, useMemo, Suspense } from "react";
import dynamic from "next/dynamic";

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

const Billing = ({ onVoucherApplied }: { onVoucherApplied?: (discount: number) => void }) => {
  const [orderType, setOrderType] = useState<'delivery' | 'pickup' | 'dine-in'>('delivery');
  const [preparationTime, setPreparationTime] = useState<string>('30'); // in minutes
  const [addressValue, setAddressValue] = useState<string>('');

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

  const handleLocationSelect = (address: string) => {
    console.log("Location selected:", address);
    setAddressValue(address);
    // Also update the hidden input
    const locationInput = document.getElementById('location') as HTMLInputElement;
    if (locationInput) {
      locationInput.value = address;
    }
  };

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
          {/* Delivery Radio */}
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

        <div className="mb-5 sm:mb-6">
          <label htmlFor="location" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Address <span className="text-red-600">*</span>
          </label>

          <input
            type="text"
            name="location"
            id="location"
            value={addressValue}
            onChange={(e) => setAddressValue(e.target.value)}
            placeholder="Enter your complete delivery address"
            required
            className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
            onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
            onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
          />
          <p className="text-xs sm:text-sm text-dark-4 mt-2">
            Please provide your complete address including area, landmark, or directions
          </p>

          {/* Map Location Picker */}
          <div className="mt-3">
            <MapLocationPicker onLocationSelect={handleLocationSelect} initialAddress={addressValue} />
          </div>
        </div>

        <div className="mb-5 sm:mb-6">
          <label htmlFor="preparationTime" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
            Estimated Time of Arrival (ETA)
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

        {orderType === 'dine-in' && (
          <div className="mb-5 sm:mb-6">
            <label htmlFor="tableNumber" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
              Table Number (Optional)
            </label>
            <input
              type="text"
              name="tableNumber"
              id="tableNumber"
              placeholder="Enter table number if you have one"
              className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            />
            <p className="text-xs sm:text-sm text-dark-4 mt-2">
              If you're already seated, let us know your table number
            </p>
          </div>
        )}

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
