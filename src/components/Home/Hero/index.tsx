import React from "react";
import HeroCarousel from "./HeroCarousel";
import HeroFeature from "./HeroFeature";

const Hero = () => {
  return (
    <section className="relative">
      {/* Full Screen Hero Slider */}
      <HeroCarousel />
      
      {/* Hero features below slider */}
      <HeroFeature />
    </section>
  );
};

export default Hero;
