import React from "react";
import Hero from "./Hero";
import Categories from "./Categories";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import Newsletter from "../Common/Newsletter";

const Home = () => {
  return (
    <>
      <Hero />
      <Categories />
      <PromoBanner />
      <BestSeller />
      <Newsletter />
    </>
  );
};

export default Home;
