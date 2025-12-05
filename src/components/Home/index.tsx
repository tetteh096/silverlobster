import React from "react";
import Hero from "./Hero";
import Categories from "./Categories";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import About from "./About";

const Home = () => {
  return (
    <>
      <Hero />
      <Categories />
      <PromoBanner />
      <BestSeller />
      <About />
    </>
  );
};

export default Home;
