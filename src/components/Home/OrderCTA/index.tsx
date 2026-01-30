"use client";
import React from "react";
import Image from "next/image";

const OrderCTA = () => {
  return (
    <section className="overflow-hidden py-12 sm:py-16 bg-gray-2">
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="relative rounded-2xl overflow-hidden">
          <Image
            src="/images/We-Deliver-within-minutes.png"
            alt="We Deliver Within Minutes - Order online, free delivery within KNUST"
            width={1170}
            height={400}
            className="w-full h-auto object-cover object-center"
            sizes="(max-width: 1280px) 100vw, 1170px"
            priority
          />
        </div>
      </div>
    </section>
  );
};

export default OrderCTA;
