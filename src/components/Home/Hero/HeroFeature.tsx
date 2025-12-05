import React from "react";
import Image from "next/image";

const featureData = [
  {
    img: "/images/icons/icon-01.svg",
    title: "Payment After Delivery",
    description: "Pay when you receive your order",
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
      <div className="flex flex-wrap items-center justify-center gap-7.5 xl:gap-12.5 py-10">
        {featureData.map((item, key) => (
          <div className="flex items-center gap-4" key={key}>
            <Image src={item.img} alt="icons" width={40} height={41} style={{ filter: 'brightness(0) saturate(100%) invert(75%) sepia(25%) saturate(500%) hue-rotate(15deg) brightness(105%) contrast(95%)' }} />

            <div>
              <h3 className="font-medium text-lg" style={{ color: 'var(--black)' }}>{item.title}</h3>
              <p className="text-sm" style={{ color: 'var(--davys-grey)' }}>{item.description}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default HeroFeature;
