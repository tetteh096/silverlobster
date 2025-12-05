'use client';

import { useState, useEffect } from 'react';

export default function BackToTop() {
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 100) {
        setIsActive(true);
      } else {
        setIsActive(false);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <a 
      href="#top" 
      className={`back-top-btn ${isActive ? 'active' : ''}`}
      aria-label="back to top" 
      onClick={(e) => {
        e.preventDefault();
        scrollToTop();
      }}
    >
      <ion-icon name="chevron-up" aria-hidden="true"></ion-icon>
    </a>
  );
}

