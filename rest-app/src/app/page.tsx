'use client';

import Header from '@/components/Header';
import Hero from '@/components/Hero';
import Service from '@/components/Service';
import About from '@/components/About';
import SpecialDish from '@/components/SpecialDish';
import Menu from '@/components/Menu';
import Testimonials from '@/components/Testimonials';
import Features from '@/components/Features';
import Events from '@/components/Events';
import Footer from '@/components/Footer';
import CartSidebar from '@/components/CartSidebar';
import FloatingCart from '@/components/FloatingCart';
import Preloader from '@/components/Preloader';
import BackToTop from '@/components/BackToTop';
import { CartProvider } from '@/context/CartContext';

export default function Home() {
  return (
    <CartProvider>
      <Preloader />
      <Header />
      
      <main>
        <article>
          <Hero />
          <Service />
          <About />
          <SpecialDish />
          <Menu />
          <Testimonials />
          <Features />
          <Events />
        </article>
      </main>

      <Footer />
      <BackToTop />
      <CartSidebar />
      <FloatingCart />
    </CartProvider>
  );
}
