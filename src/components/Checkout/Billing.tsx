"use client";
import React from "react";

const Billing = () => {
  return (
    <div className="mt-6 sm:mt-9">
      <h2 className="font-bold text-dark text-xl sm:text-2xl mb-5 sm:mb-6" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
        Contact Information
      </h2>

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
      </div>
    </div>
  );
};

export default Billing;
