"use client";
import React, { useState } from "react";

const DeliveryOption = () => {
  const [deliveryType, setDeliveryType] = useState<"pickup" | "delivery">("delivery");

  return (
    <div className="lg:max-w-[670px] w-full">
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="border-b border-gray-200 py-5 sm:py-6 px-4 sm:px-5.5 bg-gradient-to-r" style={{ 
          background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
        }}>
          <h3 className="font-bold text-xl sm:text-2xl text-dark mb-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
            Delivery Option
          </h3>
          <p className="text-sm sm:text-base text-dark-4">Choose how you'd like to receive your order</p>
        </div>

        <div className="py-6 sm:py-10 px-4 sm:px-8.5">
          <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
            {/* Pickup Option */}
            <button
              type="button"
              onClick={() => setDeliveryType("pickup")}
              className={`flex-1 flex flex-col items-center justify-center p-4 sm:p-6 rounded-xl border-2 transition-all duration-300 ${
                deliveryType === "pickup"
                  ? "border-red-500 bg-gradient-to-br from-red-50 to-red-100 shadow-xl ring-2 sm:ring-4 ring-red-200 transform scale-105"
                  : "border-gray-300 hover:border-gray-400 hover:shadow-lg bg-white"
              }`}
            >
              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mb-3 sm:mb-5 ${
                deliveryType === "pickup"
                  ? "bg-red-600 text-white shadow-lg"
                  : "bg-gray-2 text-dark"
              }`}>
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                  />
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                  />
                </svg>
              </div>
              <h4 className={`font-semibold text-lg sm:text-xl mb-2 sm:mb-3 ${
                deliveryType === "pickup" ? "text-red-600" : "text-dark"
              }`}>
                Pickup
              </h4>
              <p className="text-sm sm:text-base text-dark-4 text-center">
                Collect your order from our restaurant
              </p>
            </button>

            {/* Delivery Option */}
            <button
              type="button"
              onClick={() => setDeliveryType("delivery")}
              className={`flex-1 flex flex-col items-center justify-center p-4 sm:p-6 rounded-xl border-2 transition-all duration-300 ${
                deliveryType === "delivery"
                  ? "border-red-500 bg-gradient-to-br from-red-50 to-red-100 shadow-xl ring-2 sm:ring-4 ring-red-200 transform scale-105"
                  : "border-gray-300 hover:border-gray-400 hover:shadow-lg bg-white"
              }`}
            >
              <div className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full flex items-center justify-center mb-3 sm:mb-5 ${
                deliveryType === "delivery"
                  ? "bg-red-600 text-white shadow-lg"
                  : "bg-gray-2 text-dark"
              }`}>
                <svg
                  className="w-8 h-8 sm:w-10 sm:h-10"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 10V3L4 14h7v7l9-11h-7z"
                  />
                </svg>
              </div>
              <h4 className={`font-semibold text-lg sm:text-xl mb-2 sm:mb-3 ${
                deliveryType === "delivery" ? "text-red-600" : "text-dark"
              }`}>
                Delivery
              </h4>
              <p className="text-sm sm:text-base text-dark-4 text-center">
                We'll deliver to your location
              </p>
            </button>
          </div>

          {deliveryType === "delivery" && (
            <div className="mt-4 sm:mt-6 p-4 sm:p-5 rounded-lg border-2 border-red-200" style={{ backgroundColor: 'var(--eerie-black-1)' }}>
              <p className="text-sm sm:text-base text-dark">
                <strong className="font-semibold">Delivery Fee:</strong> Delivery charges may apply based on your location.
              </p>
            </div>
          )}

          {deliveryType === "pickup" && (
            <div className="mt-4 sm:mt-6 p-4 sm:p-5 bg-green-50 rounded-lg border border-green-200">
              <p className="text-sm sm:text-base text-dark">
                <strong className="font-semibold">Pickup Available:</strong> Your order will be ready for pickup in 20-30 minutes.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeliveryOption;

