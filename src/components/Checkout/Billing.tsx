"use client";
import React, { useState } from "react";

const Billing = () => {
  const [orderType, setOrderType] = useState<'delivery' | 'pickup' | 'dine-in'>('delivery');

  return (
    <div className="mt-6 sm:mt-9">
      <h2 className="font-bold text-dark text-xl sm:text-2xl mb-5 sm:mb-6" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
        Order Type & Contact Information
      </h2>

      {/* Order Type Selection */}
      <div className="bg-white shadow-xl rounded-2xl p-5 sm:p-6 lg:p-8.5 border border-gray-100 mb-5 sm:mb-6">
        <label className="block mb-3 sm:mb-4 font-semibold text-dark text-sm sm:text-base">
          How would you like to receive your order? <span className="text-red-600">*</span>
        </label>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
          <button
            type="button"
            onClick={() => setOrderType('delivery')}
            className={`py-4 px-5 rounded-xl border-2 font-semibold text-sm sm:text-base transition-all duration-200 ${
              orderType === 'delivery'
                ? 'border-gold-crayola bg-gold-crayola/10 text-dark shadow-lg'
                : 'border-gray-300 bg-white text-dark-4 hover:border-gray-400'
            }`}
            style={orderType === 'delivery' ? { borderColor: 'var(--gold-crayola)', color: 'var(--dark)' } : {}}
          >
            <div className="flex flex-col items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              <span>Delivery</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setOrderType('pickup')}
            className={`py-4 px-5 rounded-xl border-2 font-semibold text-sm sm:text-base transition-all duration-200 ${
              orderType === 'pickup'
                ? 'border-gold-crayola bg-gold-crayola/10 text-dark shadow-lg'
                : 'border-gray-300 bg-white text-dark-4 hover:border-gray-400'
            }`}
            style={orderType === 'pickup' ? { borderColor: 'var(--gold-crayola)', color: 'var(--dark)' } : {}}
          >
            <div className="flex flex-col items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              <span>Pickup</span>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setOrderType('dine-in')}
            className={`py-4 px-5 rounded-xl border-2 font-semibold text-sm sm:text-base transition-all duration-200 ${
              orderType === 'dine-in'
                ? 'border-gold-crayola bg-gold-crayola/10 text-dark shadow-lg'
                : 'border-gray-300 bg-white text-dark-4 hover:border-gray-400'
            }`}
            style={orderType === 'dine-in' ? { borderColor: 'var(--gold-crayola)', color: 'var(--dark)' } : {}}
          >
            <div className="flex flex-col items-center gap-2">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span>Dine In</span>
            </div>
          </button>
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

        {orderType === 'delivery' && (
          <div className="mb-5 sm:mb-6">
            <label htmlFor="location" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
              Delivery Location <span className="text-red-600">*</span>
            </label>

            <input
              type="text"
              name="location"
              id="location"
              placeholder="Enter your complete delivery address"
              required
              className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            />
            <p className="text-xs sm:text-sm text-dark-4 mt-2">
              Please provide your complete address including area, landmark, or directions
            </p>
          </div>
        )}

        {orderType === 'pickup' && (
          <div className="mb-5 sm:mb-6">
            <label htmlFor="pickupTime" className="block mb-2 sm:mb-3 font-semibold text-dark text-sm sm:text-base">
              Preferred Pickup Time <span className="text-red-600">*</span>
            </label>
            <input
              type="datetime-local"
              name="pickupTime"
              id="pickupTime"
              required
              className="rounded-xl border-2 border-gray-300 bg-white placeholder:text-dark-5 w-full py-3 sm:py-3.5 px-4 sm:px-5 outline-none duration-200 focus:border-gold-crayola focus:shadow-lg text-sm sm:text-base"
              onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
              onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
            />
            <p className="text-xs sm:text-sm text-dark-4 mt-2">
              When would you like to pick up your order?
            </p>
          </div>
        )}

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
