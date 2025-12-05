import { selectTotalPrice } from "@/redux/features/cart-slice";
import { useAppSelector } from "@/redux/store";
import React from "react";
import { useSelector } from "react-redux";
import Link from "next/link";

const OrderSummary = () => {
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const totalPrice = useSelector(selectTotalPrice);

  return (
    <div className="lg:max-w-[455px] w-full">
      {/* <!-- order list box --> */}
      <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100 sticky top-4">
        <div className="border-b border-gray-200 bg-gradient-to-r py-5 sm:py-6 px-4 sm:px-8.5" style={{ 
          background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
        }}>
          <h3 className="font-bold text-lg sm:text-xl text-dark" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
            Order Summary
          </h3>
        </div>

        <div className="pt-2.5 pb-6 sm:pb-8.5 px-4 sm:px-8.5">
          {/* <!-- title --> */}
          <div className="flex items-center justify-between py-4 border-b border-gray-200 bg-gray-50 px-4 sm:px-0">
            <div>
              <h4 className="font-semibold text-dark">Product</h4>
            </div>
            <div>
              <h4 className="font-semibold text-dark text-right">Subtotal</h4>
            </div>
          </div>

          {/* <!-- product item --> */}
          <div className="max-h-[300px] overflow-y-auto">
            {cartItems.map((item, key) => (
              <div key={key} className="flex items-center justify-between py-4 border-b border-gray-100 px-4 sm:px-0">
                <div className="flex-1">
                  <p className="text-dark font-medium">{item.title}</p>
                  <p className="text-sm text-dark-4">Qty: {item.quantity}</p>
                </div>
                <div>
                  <p className="text-dark text-right font-semibold">
                    GHC {(item.discountedPrice * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* <!-- total --> */}
          <div className="flex items-center justify-between pt-6 pb-4 border-t-2 border-gray-300 mt-4 bg-gray-50 -mx-4 sm:-mx-8.5 px-4 sm:px-8.5 rounded-b-xl">
            <div>
              <p className="font-bold text-xl sm:text-2xl text-dark">Total</p>
            </div>
            <div>
              <p className="font-bold text-2xl sm:text-3xl text-right" style={{ color: 'var(--gold-crayola)' }}>
                GHC {totalPrice.toFixed(2)}
              </p>
            </div>
          </div>

          {/* <!-- checkout button --> */}
          <Link
            href="/checkout"
            className="w-full flex justify-center items-center gap-2 font-semibold text-black py-3 sm:py-4 px-4 sm:px-6 rounded-lg ease-out duration-200 hover:shadow-xl transform hover:-translate-y-1 transition-all mt-4 sm:mt-6 text-sm sm:text-base"
            style={{ 
              backgroundColor: 'var(--gold-crayola)',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            }}
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Proceed to Checkout
          </Link>
        </div>
      </div>
    </div>
  );
};

export default OrderSummary;
