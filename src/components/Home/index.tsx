"use client";
import React from "react";
import Hero from "./Hero";
import BranchSelector from "@/components/BranchSelector";
import Categories from "./Categories";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import About from "./About";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

const Home = () => {
  return (
    <>
      <Hero />
      <AnimatedWrapper animation="fade-in-up" delay={100}>
        <BranchSelector />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={200}>
        <Categories />
      </AnimatedWrapper>
      <AnimatedWrapper animation="scale-in" delay={400}>
        <PromoBanner />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in-up" delay={600}>
        <BestSeller />
      </AnimatedWrapper>
      <AnimatedWrapper animation="fade-in" delay={800}>
        <About />
      </AnimatedWrapper>
    </>
  );
};

export default Home;
