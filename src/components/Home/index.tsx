"use client";
import React from "react";
import Hero from "./Hero";
import OurMenu from "./OurMenu";
import PromoBanner from "./PromoBanner";
import RecommendedForYou from "./RecommendedForYou";
import BestSeller from "./BestSeller";
import Testimonials from "./Testimonials";
import WhyWeAreBest from "./WhyWeAreBest";
import HowItWorks from "./HowItWorks";
import OrderCTA from "./OrderCTA";
import About from "./About";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

const Home = () => {
  return (
    <>
      <Hero />
      <AnimatedWrapper animation="fade-in-up" delay={50}>
        <OurMenu />
      </AnimatedWrapper>
      {/* PromoBanner hides itself if API returns no promo items */}
      <AnimatedWrapper animation="scale-in" delay={150}>
        <PromoBanner />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={250}>
        <RecommendedForYou />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={350}>
        <BestSeller />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={450}>
        <Testimonials />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={550}>
        <WhyWeAreBest />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={650}>
        <HowItWorks />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={700}>
        <OrderCTA />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in" delay={750}>
        <About />
      </AnimatedWrapper>
    </>
  );
};

export default Home;
