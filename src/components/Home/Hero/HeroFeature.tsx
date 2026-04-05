import React from "react";

const featureData = [
  {
    icon: "💳",
    title: "Payment Before Delivery",
    description: "Payment validates your order",
  },
  {
    icon: "⚡",
    title: "Fast Response Time",
    description: "Quick service guaranteed",
  },
];

const HeroFeature = () => {
  return (
    <div className="w-full" style={{ backgroundColor: '#0f1923' }}>
      <div className="max-w-[1060px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        <div className="grid grid-cols-2 gap-3 sm:gap-6 md:gap-8 xl:gap-12.5 py-5 sm:py-7">
          {featureData.map((item, key) => (
            <div className="flex items-center gap-3 sm:gap-4 w-full min-w-0" key={key}>
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center flex-shrink-0 text-lg sm:text-xl"
                style={{ backgroundColor: 'rgba(74, 222, 128, 0.15)' }}>
                {item.icon}
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-sm sm:text-base leading-tight text-white" style={{ fontFamily: "'Montserrat', sans-serif" }}>
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm leading-snug" style={{ color: 'rgba(255,255,255,0.5)' }}>
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default HeroFeature;
