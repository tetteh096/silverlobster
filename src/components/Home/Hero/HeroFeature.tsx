import React from "react";
import Image from "next/image";

const featureData = [
  {
    img: "/images/icons/icon-01.svg",
    title: "Payment Before Delivery",
    description: "Payment validates your order",
  },
  {
    img: "/images/icons/icon-02.svg",
    title: "Fast Response Time",
    description: "Quick service guaranteed",
  },
];

const HeroFeature = () => {
  return (
    <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-8 xl:px-0" style={{ backgroundColor: 'var(--eerie-black-1)' }}>
      {/* One line: Payment Before Delivery + Fast Response Time side by side on all screens */}
      <div className="grid grid-cols-2 gap-3 sm:gap-6 md:gap-8 xl:gap-12.5 py-6 sm:py-8 md:py-10">
        {featureData.map((item, key) => (
          <div className="flex items-center gap-2 sm:gap-4 w-full min-w-0" key={key}>
            <Image src={item.img} alt="" width={40} height={41} className="w-8 h-8 sm:w-10 sm:h-10 flex-shrink-0" style={{ filter: 'brightness(0) saturate(100%) invert(75%) sepia(25%) saturate(500%) hue-rotate(15deg) brightness(105%) contrast(95%)' }} />
            <div className="min-w-0">
              <h3 className="font-medium text-sm sm:text-base md:text-lg leading-tight" style={{ color: 'var(--black)' }}>{item.title}</h3>
              <p className="text-xs sm:text-sm leading-snug" style={{ color: 'var(--davys-grey)' }}>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HeroFeature;
