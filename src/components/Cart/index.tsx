"use client";
import React from "react";
import Discount from "./Discount";
import DeliveryOption from "./DeliveryOption";
import OrderSummary from "./OrderSummary";
import { useAppSelector, useAppDispatch } from "@/redux/store";
import { removeAllItemsFromCart, removeItemFromCart, updateCartItemQuantity } from "@/redux/features/cart-slice";
import SingleItem from "./SingleItem";
import Breadcrumb from "../Common/Breadcrumb";
import Link from "next/link";
import Image from "next/image";

const Cart = () => {
  const cartItems = useAppSelector((state) => state.cartReducer.items);
  const dispatch = useAppDispatch();

  const handleClearCart = () => {
    if (confirm("Are you sure you want to clear your cart?")) {
      dispatch(removeAllItemsFromCart());
    }
  };

  const handleRemoveItem = (id: number) => {
    dispatch(removeItemFromCart(id));
  };

  const handleUpdateQuantity = (id: number, quantity: number) => {
    dispatch(updateCartItemQuantity({ id, quantity }));
  };

  return (
    <>
      {/* Hero Section with Image */}
      <div className="relative w-full h-[200px] sm:h-[300px] md:h-[400px] lg:h-[450px] overflow-hidden">
        {/* Background Image */}
        <div className="absolute inset-0 w-full h-full">
          <Image
            src="/images/top-view-vegetable-soup-with-meat-inside-plate-grey.jpg"
            alt="Shopping Cart"
            fill
            className="object-cover"
            priority
            sizes="100vw"
          />
          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-b from-black/50 via-black/40 to-black/60"></div>
        </div>

        {/* Content Overlay */}
        <div className="relative z-10 h-full flex items-center justify-center pt-20 sm:pt-24">
          <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0 text-center">
            <h1 className="font-bold text-white text-4xl sm:text-5xl md:text-6xl lg:text-7xl mb-4 sm:mb-5 drop-shadow-2xl" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
              Your Cart
            </h1>
            <p className="text-white text-lg sm:text-xl md:text-2xl mb-5 sm:mb-6 drop-shadow-lg max-w-2xl mx-auto font-light">
              Review your order and proceed to checkout
            </p>
            
            {/* Breadcrumb */}
            <div className="flex items-center justify-center gap-2 text-sm sm:text-base">
              <Link 
                href="/" 
                className="text-white/90 hover:text-gold-crayola transition-colors duration-200"
                style={{ color: 'var(--white)' }}
              >
                Home
              </Link>
              <span className="text-white/70">/</span>
              <span className="font-medium" style={{ color: 'var(--gold-crayola)' }}>Cart</span>
            </div>
          </div>
        </div>
      </div>

      {cartItems.length > 0 ? (
        <section className="overflow-hidden py-8 sm:py-12 lg:py-20 bg-gray-2">
          <div className="max-w-[1170px] w-full mx-auto px-3 sm:px-4 md:px-8 xl:px-0">
            <div className="flex flex-wrap items-center justify-between gap-3 sm:gap-5 mb-6 sm:mb-8">
              <div>
                <h2 className="font-bold text-dark text-2xl sm:text-3xl lg:text-4xl mb-1" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
                  Your Cart
                </h2>
                <p className="text-sm sm:text-base text-dark-4">
                  {cartItems.length} {cartItems.length === 1 ? 'item' : 'items'} in your cart
                </p>
              </div>
              <button 
                onClick={handleClearCart}
                className="font-semibold text-sm sm:text-base transition-all duration-200 hover:opacity-80 px-4 py-2.5 rounded-lg border-2 border-red-200 bg-red-50 text-red-600 hover:bg-red-100 hover:border-red-300 shadow-sm hover:shadow-md" 
              >
                Clear Cart
              </button>
            </div>

            {/* Desktop Table View */}
            <div className="hidden lg:block bg-white rounded-2xl shadow-xl overflow-hidden border border-gray-100">
              <div className="w-full overflow-x-auto">
                <div className="min-w-[1170px]">
                  {/* <!-- table header --> */}
                  <div className="flex items-center py-6 px-7.5 bg-gradient-to-r border-b-2 border-gray-200" style={{ 
                    background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
                  }}>
                    <div className="min-w-[400px]">
                      <p className="text-dark font-bold text-base">Product</p>
                    </div>

                    <div className="min-w-[180px]">
                      <p className="text-dark font-bold text-base">Price</p>
                    </div>

                    <div className="min-w-[275px]">
                      <p className="text-dark font-bold text-base">Quantity</p>
                    </div>

                    <div className="min-w-[200px]">
                      <p className="text-dark font-bold text-base">Subtotal</p>
                    </div>

                    <div className="min-w-[50px]">
                      <p className="text-dark text-right font-bold text-base">Action</p>
                    </div>
                  </div>

                  {/* <!-- cart item --> */}
                  {cartItems.length > 0 &&
                    cartItems.map((item, key) => (
                      <SingleItem item={item} key={key} />
                    ))}
                </div>
              </div>
            </div>

            {/* Mobile Card View */}
            <div className="lg:hidden space-y-4">
              {cartItems.length > 0 &&
                cartItems.map((item, key) => (
                  <div key={key} className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-shadow duration-300 p-4 border border-gray-100">
                    <div className="flex gap-4 mb-4">
                      <div className="relative flex-shrink-0 w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-gray-2 overflow-hidden shadow-md ring-1 ring-gray-200">
                        <Image 
                          fill
                          src={item.imgs?.thumbnails[0]} 
                          alt={item.title}
                          className="object-cover"
                          sizes="96px"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-dark text-base sm:text-lg mb-1.5 line-clamp-2">
                          {item.title}
                        </h3>
                        <p className="text-dark font-bold text-base sm:text-lg mb-2" style={{ color: 'var(--gold-crayola)' }}>
                          GHC {item.discountedPrice}
                        </p>
                      </div>
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        aria-label="Remove item"
                        className="flex-shrink-0 w-9 h-9 flex items-center justify-center rounded-lg bg-red-50 border-2 border-red-200 text-red-600 hover:bg-red-100 hover:border-red-300 transition-all duration-200 shadow-sm hover:shadow-md"
                      >
                        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                        </svg>
                      </button>
                    </div>
                    
                    <div className="flex items-center justify-between pt-4 border-t-2 border-gray-200">
                      <div className="flex items-center rounded-xl border-2 border-gray-300 shadow-sm hover:shadow-md transition-shadow">
                        <button
                          onClick={() => {
                            if (item.quantity > 1) {
                              handleUpdateQuantity(item.id, item.quantity - 1);
                            }
                          }}
                          disabled={item.quantity <= 1}
                          className="flex items-center justify-center w-11 h-11 hover:bg-gray-100 rounded-l-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M3 10a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                        <span className="flex items-center justify-center w-14 h-11 border-x-2 border-gray-300 font-bold text-dark text-base">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          className="flex items-center justify-center w-11 h-11 hover:bg-gray-100 rounded-r-xl transition-colors"
                          style={{ minWidth: '44px', minHeight: '44px' }}
                        >
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M10 3a1 1 0 011 1v5h5a1 1 0 110 2h-5v5a1 1 0 11-2 0v-5H4a1 1 0 110-2h5V4a1 1 0 011-1z" clipRule="evenodd" />
                          </svg>
                        </button>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-dark-4 mb-1 font-medium">Subtotal</p>
                        <p className="text-dark font-bold text-xl" style={{ color: 'var(--gold-crayola)' }}>
                          GHC {(item.discountedPrice * item.quantity).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            <div className="flex flex-col gap-5 sm:gap-7.5 mt-6 sm:mt-9">
              {/* Delivery Option Section */}
              <DeliveryOption />

              {/* Discount and Order Summary */}
              <div className="flex flex-col lg:flex-row gap-5 sm:gap-7.5 xl:gap-11">
                <Discount />
                <OrderSummary />
              </div>
            </div>
          </div>
        </section>
      ) : (
        <>
          <div className="text-center mt-8">
            <div className="mx-auto pb-7.5">
              <svg
                className="mx-auto"
                width="100"
                height="100"
                viewBox="0 0 100 100"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <circle cx="50" cy="50" r="50" fill="#F3F4F6" />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M36.1693 36.2421C35.6126 36.0565 35.0109 36.3574 34.8253 36.9141C34.6398 37.4707 34.9406 38.0725 35.4973 38.258L35.8726 38.3831C36.8308 38.7025 37.4644 38.9154 37.9311 39.1325C38.373 39.3381 38.5641 39.5036 38.6865 39.6734C38.809 39.8433 38.9055 40.0769 38.9608 40.5612C39.0192 41.0726 39.0208 41.7409 39.0208 42.751L39.0208 46.5361C39.0208 48.4735 39.0207 50.0352 39.1859 51.2634C39.3573 52.5385 39.7241 53.6122 40.5768 54.4649C41.4295 55.3176 42.5032 55.6844 43.7783 55.8558C45.0065 56.0209 46.5681 56.0209 48.5055 56.0209H59.9166C60.5034 56.0209 60.9791 55.5452 60.9791 54.9584C60.9791 54.3716 60.5034 53.8959 59.9166 53.8959H48.5833C46.5498 53.8959 45.1315 53.8936 44.0615 53.7498C43.022 53.61 42.4715 53.3544 42.0794 52.9623C41.9424 52.8253 41.8221 52.669 41.7175 52.4792H55.7495C56.3846 52.4792 56.9433 52.4793 57.4072 52.4292C57.9093 52.375 58.3957 52.2546 58.8534 51.9528C59.3111 51.651 59.6135 51.2513 59.8611 50.8111C60.0898 50.4045 60.3099 49.891 60.56 49.3072L61.2214 47.7641C61.766 46.4933 62.2217 45.4302 62.4498 44.5655C62.6878 43.6634 62.7497 42.7216 62.1884 41.8704C61.627 41.0191 60.737 40.705 59.8141 40.5684C58.9295 40.4374 57.7729 40.4375 56.3903 40.4375L41.0845 40.4375C41.0806 40.3979 41.0765 40.3588 41.0721 40.3201C40.9937 39.6333 40.8228 39.0031 40.4104 38.4309C39.998 37.8588 39.4542 37.4974 38.8274 37.2058C38.2377 36.9315 37.4879 36.6816 36.6005 36.3858L36.1693 36.2421ZM41.1458 42.5625C41.1458 42.6054 41.1458 42.6485 41.1458 42.692L41.1458 46.4584C41.1458 48.1187 41.1473 49.3688 41.2262 50.3542H55.6975C56.4 50.3542 56.8429 50.3528 57.1791 50.3165C57.4896 50.2829 57.6091 50.2279 57.6836 50.1787C57.7582 50.1296 57.8559 50.0415 58.009 49.7692C58.1748 49.4745 58.3506 49.068 58.6273 48.4223L59.2344 47.0057C59.8217 45.6355 60.2119 44.7177 60.3951 44.0235C60.5731 43.3488 60.4829 43.1441 60.4143 43.0401C60.3458 42.9362 60.1931 42.7727 59.5029 42.6705C58.7927 42.5653 57.7954 42.5625 56.3047 42.5625H41.1458Z"
                  fill="#8D93A5"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M40.4375 60.625C40.4375 62.3855 41.8646 63.8125 43.625 63.8125C45.3854 63.8125 46.8125 62.3855 46.8125 60.625C46.8125 58.8646 45.3854 57.4375 43.625 57.4375C41.8646 57.4375 40.4375 58.8646 40.4375 60.625ZM43.625 61.6875C43.0382 61.6875 42.5625 61.2118 42.5625 60.625C42.5625 60.0382 43.0382 59.5625 43.625 59.5625C44.2118 59.5625 44.6875 60.0382 44.6875 60.625C44.6875 61.2118 44.2118 61.6875 43.625 61.6875Z"
                  fill="#8D93A5"
                />
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M56.375 63.8126C54.6146 63.8126 53.1875 62.3856 53.1875 60.6251C53.1875 58.8647 54.6146 57.4376 56.375 57.4376C58.1354 57.4376 59.5625 58.8647 59.5625 60.6251C59.5625 62.3856 58.1354 63.8126 56.375 63.8126ZM55.3125 60.6251C55.3125 61.212 55.7882 61.6876 56.375 61.6876C56.9618 61.6876 57.4375 61.212 57.4375 60.6251C57.4375 60.0383 56.9618 59.5626 56.375 59.5626C55.7882 59.5626 55.3125 60.0383 55.3125 60.6251Z"
                  fill="#8D93A5"
                />
              </svg>
            </div>

            <p className="pb-6">Your cart is empty!</p>

            <Link
              href="/shop-with-sidebar"
              className="w-full max-w-[384px] mx-auto flex justify-center items-center gap-2 font-semibold text-black py-4 px-6 rounded-lg ease-out duration-200 hover:shadow-lg transform hover:-translate-y-0.5 transition-all"
              style={{ backgroundColor: 'var(--gold-crayola)' }}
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
                  d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                />
              </svg>
              Browse Menu
            </Link>
          </div>
        </>
      )}
    </>
  );
};

export default Cart;
