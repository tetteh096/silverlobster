import React from "react";
import Image from "next/image";

const PromoBanner = () => {
  return (
    <section className="overflow-hidden py-20 bg-gray-50">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* <!-- promo banner big --> */}
        <div className="relative z-1 overflow-hidden rounded-lg bg-gradient-to-r from-blue/10 to-blue/5 py-12.5 lg:py-17.5 xl:py-22.5 px-4 sm:px-7.5 lg:px-14 xl:px-19 mb-7.5 min-h-[300px] lg:min-h-[400px]">
          <div className="max-w-[550px] w-full relative z-10">
            <span className="block font-medium text-xl text-blue mb-3">
              This Sunday
            </span>

            <h2 className="font-bold text-xl lg:text-heading-4 xl:text-heading-3 text-dark mb-5">
              Sunday Special
            </h2>

            <p className="text-lg text-dark/80 mb-6">
              Discover our refreshing selection of premium beverages and drinks. 
              Perfect for your weekend enjoyment with family and friends.
            </p>

            <a
              href="/shop-with-sidebar"
              className="inline-flex font-medium text-custom-sm text-white bg-blue py-[11px] px-9.5 rounded-md ease-out duration-200 hover:bg-blue-dark mt-7.5"
            >
              Explore Menu
            </a>
          </div>

          <div className="absolute bottom-0 right-0 lg:right-8 xl:right-16 w-[200px] sm:w-[250px] lg:w-[320px] xl:w-[380px] h-[250px] sm:h-[300px] lg:h-[380px] xl:h-[450px] -z-0">
            <Image
              src="/images/categories/drinks.jpg"
              alt="Sunday Special Drinks"
              fill
              className="object-contain"
              sizes="(max-width: 640px) 200px, (max-width: 1024px) 320px, 380px"
              priority
            />
          </div>
        </div>

        <div className="grid gap-7.5 grid-cols-1 lg:grid-cols-2">
          {/* <!-- promo banner small --> */}
          <div className="relative z-1 overflow-hidden rounded-lg bg-gradient-to-br from-[#DBF4F3] to-[#C8E8E6] py-8 xl:py-12 px-4 sm:px-7.5 xl:px-10 min-h-[200px] flex items-center">
            <div className="flex-1 text-right pr-4 sm:pr-6">
              <span className="block text-base sm:text-lg text-dark mb-1.5 font-medium">
                Grilled Specials
              </span>

              <h2 className="font-bold text-lg sm:text-xl lg:text-heading-4 text-dark mb-2">
                Fresh From The Grill
              </h2>

              <p className="font-semibold text-sm sm:text-custom-1 text-teal mb-4">
                Perfectly Grilled
              </p>

              <a
                href="/shop-with-sidebar"
                className="inline-flex font-medium text-custom-sm text-white bg-teal py-2.5 px-6 sm:px-8.5 rounded-md ease-out duration-200 hover:bg-teal-dark"
              >
                Order Now
              </a>
            </div>

            <div className="relative w-24 h-24 sm:w-28 sm:h-28 lg:w-32 lg:h-32 flex-shrink-0">
              <div className="absolute inset-0 rounded-full overflow-hidden shadow-lg ring-4 ring-white/50">
                <Image
                  src="/images/categories/grilled.jpg"
                  alt="Grilled Specials"
                  fill
                  className="object-cover"
                  sizes="(max-width: 640px) 96px, (max-width: 1024px) 112px, 128px"
                />
              </div>
            </div>
          </div>

          {/* <!-- promo banner small --> */}
          <div className="relative z-1 overflow-hidden rounded-lg bg-[#FFECE1] py-10 xl:py-16 px-4 sm:px-7.5 xl:px-10 min-h-[200px]">
            <div className="absolute top-1/2 -translate-y-1/2 right-3 sm:right-8.5 -z-1 w-[160px] sm:w-[180px] lg:w-[200px] h-[160px] sm:h-[180px] lg:h-[200px]">
              <Image
                src="/images/categories/chicken.jpg"
                alt="Chicken Delights"
                fill
                className="object-contain rounded-lg"
                sizes="(max-width: 640px) 160px, (max-width: 1024px) 180px, 200px"
              />
            </div>

            <div>
              <span className="block text-lg text-dark mb-1.5">
                Chicken Delights
              </span>

              <h2 className="font-bold text-xl lg:text-heading-4 text-dark mb-2.5">
                Tender & <span className="text-orange">Juicy</span>
              </h2>

              <p className="max-w-[285px] text-custom-sm">
                Our signature chicken dishes made with premium ingredients and authentic flavors.
              </p>

              <a
                href="/shop-with-sidebar"
                className="inline-flex font-medium text-custom-sm text-white bg-orange py-2.5 px-8.5 rounded-md ease-out duration-200 hover:bg-orange-dark mt-7.5"
              >
                Order Now
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default PromoBanner;
