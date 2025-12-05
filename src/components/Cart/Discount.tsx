import React from "react";

const Discount = () => {
  return (
    <div className="lg:max-w-[670px] w-full">
      <form>
        {/* <!-- coupon box --> */}
        <div className="bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
        <div className="border-b border-gray-200 py-5 sm:py-6 px-4 sm:px-5.5 bg-gradient-to-r" style={{ 
          background: 'linear-gradient(135deg, var(--eerie-black-1) 0%, var(--eerie-black-2) 100%)',
        }}>
          <h3 className="font-bold text-xl sm:text-2xl text-dark mb-2" style={{ fontFamily: 'var(--fontFamily-forum)' }}>
            Have a discount code?
          </h3>
          <p className="text-sm sm:text-base text-dark-4">Enter your coupon code below</p>
        </div>

          <div className="py-6 sm:py-8 px-4 sm:px-8.5">
            <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 xl:gap-5.5">
              <div className="flex-1 w-full sm:min-w-[250px]">
                <input
                  type="text"
                  name="coupon"
                  id="coupon"
                  placeholder="Enter coupon code"
                  className="w-full py-3 px-4 sm:px-5 rounded-lg border-2 border-gray-300 bg-white placeholder:text-dark-5 outline-none duration-200 focus:shadow-md text-sm sm:text-base"
                  onFocus={(e) => e.currentTarget.style.borderColor = 'var(--gold-crayola)'}
                  onBlur={(e) => e.currentTarget.style.borderColor = '#d1d5db'}
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center justify-center font-semibold text-black py-3 px-6 sm:px-8 rounded-xl ease-out duration-200 hover:shadow-xl transform hover:-translate-y-1 transition-all text-sm sm:text-base w-full sm:w-auto"
                style={{ 
                  backgroundColor: 'var(--gold-crayola)',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
                }}
              >
                Apply Code
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Discount;
