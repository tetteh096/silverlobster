'use client';

import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Service from '@/components/Service';
import About from '@/components/About';
import SpecialDish from '@/components/SpecialDish';
import BranchSelector from '@/components/BranchSelector';
import Menu from '@/components/Menu';
import Testimonials from '@/components/Testimonials';
import Promotions from '@/components/Promotions';
import Recommended from '@/components/Recommended';
import Events from '@/components/Events';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';
import FloatingCart from '@/components/FloatingCart';
import Preloader from '@/components/Preloader';
import BackToTop from '@/components/BackToTop';
export default function Home() {
  return (
    <>
      <Preloader />
      <Header />
      
      <main>
        <article>
          <Hero />
          <BranchSelector />
          <Service />
          <About />
          <SpecialDish />
          <Menu />
          <Promotions />
          <Recommended />
          <Testimonials />
          <Events />
        </article>
      </main>

      <Footer />
      <BackToTop />
      <CartSidebar />
      <FloatingCart />
    </>
  );
}
