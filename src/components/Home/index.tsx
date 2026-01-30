"use client";
import React from "react";
import Hero from "./Hero";
import BannerSection from "./BannerSection";
import Categories from "./Categories";
import PromoBanner from "./PromoBanner";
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
        <BannerSection />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={100}>
        <Categories />
      </AnimatedWrapper>
      <AnimatedWrapper animation="scale-in" delay={200}>
        <PromoBanner />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={300}>
        <BestSeller />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={400}>
        <Testimonials />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={500}>
        <WhyWeAreBest />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={600}>
        <HowItWorks />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={650}>
        <OrderCTA />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in" delay={700}>
        <About />
      </AnimatedWrapper>
    </>
  );
};

export default Home;
