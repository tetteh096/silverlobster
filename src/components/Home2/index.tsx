"use client";
import React from "react";
import Hero from "../Home/Hero";
import TrustBar from "./TrustBar";
import OurMenu from "./OurMenu";
import PromoBanner from "./PromoBanner";
import Recommendations from "./Recommendations";
import BestSellers from "./BestSellers";
import StepsSection from "./StepsSection";
import TestimonialsSection from "./TestimonialsSection";
import StorySection from "./StorySection";
import FinalCTA from "./FinalCTA";

const Home2 = () => {
  return (
    <>
      <Hero />
      <TrustBar />
      <OurMenu />
      <PromoBanner />
      <Recommendations />
      <BestSellers />
      <StepsSection />
      <TestimonialsSection />
      <StorySection />
      <FinalCTA />
    </>
  );
};

export default Home2;
