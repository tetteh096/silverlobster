'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useCart } from '@/context/CartContext';
import { useBranch } from '@/context/BranchContext';
import IonIcon from './IonIcon';

export default function Header() {
  const [isNavOpen, setIsNavOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const { getCartCount, setIsCartOpen } = useCart();
  const { selectedBranch } = useBranch();
  const cartCount = getCartCount();

  useEffect(() => {
    if (isNavOpen) {
      document.body.classList.add('nav-active');
    } else {
      document.body.classList.remove('nav-active');
    }
  }, [isNavOpen]);

  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY;
      setIsScrolled(scrollTop > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <>
      {/* Branch Selection Banner */}
      {!selectedBranch && (
        <div style={{
          backgroundColor: 'var(--gold-crayola)',
          color: 'var(--smoky-black-1)',
          padding: '0.75rem',
          textAlign: 'center',
          fontWeight: '600',
          fontSize: '0.95rem'
        }}>
          📍 Please select a branch below to view menu and place orders
        </div>
      )}
      
      {/* TOPBAR */}
      <div className="topbar">
        <div className="container">
          <address className="topbar-item">
            <div className="icon">
              <IonIcon name="location-outline" />
            </div>
            <span className="span">Accra, Ghana</span>
          </address>

          <div className="separator"></div>

          <div className="topbar-item item-2">
            <div className="icon">
              <IonIcon name="time-outline" />
            </div>
            <span className="span">Daily : 8.00 am to 10.00 pm</span>
          </div>

          <a href="tel:+233123456789" className="topbar-item link">
            <div className="icon">
              <IonIcon name="call-outline" />
            </div>
            <span className="span">+233 123 456 789</span>
          </a>

          <div className="separator"></div>

          <a href="mailto:info@cravingsghana.com" className="topbar-item link">
            <div className="icon">
              <IonIcon name="mail-outline" />
            </div>
            <span className="span">info@cravingsghana.com</span>
          </a>
        </div>
      </div>

      {/* HEADER */}
      <header className={`header ${isScrolled ? 'scrolled' : ''}`} data-header>
        <div className="container">
          <Link href="/" className="logo">
            <Image src="/images/logo.svg" width={160} height={50} alt="Cravings Ghana - Home" />
          </Link>

          <nav className={`navbar ${isNavOpen ? 'active' : ''}`} data-navbar>
            <button 
              className="close-btn" 
              aria-label="close menu" 
              onClick={() => setIsNavOpen(false)}
            >
              <IonIcon name="close-outline" />
            </button>

            <Link href="/" className="logo">
              <Image src="/images/logo.svg" width={160} height={50} alt="Cravings Ghana - Home" />
            </Link>

            <ul className="navbar-list">
              <li className="navbar-item">
                <a href="#home" className="navbar-link hover-underline active" onClick={() => {
                  setIsNavOpen(false);
                  document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  <div className="separator"></div>
                  <span className="span">Home</span>
                </a>
              </li>

              <li className="navbar-item">
                <a href="#menu" className="navbar-link hover-underline" onClick={(e) => {
                  e.preventDefault();
                  setIsNavOpen(false);
                  // Always scroll to menu - it will show BranchSelector if no branch selected
                  setTimeout(() => {
                    document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' });
                  }, 100);
                }}>
                  <div className="separator"></div>
                  <span className="span">Menu</span>
                </a>
              </li>

              <li className="navbar-item">
                <a href="#about" className="navbar-link hover-underline" onClick={() => {
                  setIsNavOpen(false);
                  document.getElementById('about')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  <div className="separator"></div>
                  <span className="span">About Us</span>
                </a>
              </li>

              <li className="navbar-item">
                <a href="#contact" className="navbar-link hover-underline" onClick={() => {
                  setIsNavOpen(false);
                  document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
                }}>
                  <div className="separator"></div>
                  <span className="span">Contact</span>
                </a>
              </li>
            </ul>

            <div className="text-center">
              <p className="headline-1 navbar-title">Visit Us</p>

              <address className="body-4">
                Accra, Ghana<br />
                East Legon
              </address>

              <p className="body-4 navbar-text">Open: 8.00 am - 10.00 pm</p>

              <a href="mailto:info@cravingsghana.com" className="body-4 sidebar-link">info@cravingsghana.com</a>

              <div className="separator"></div>

              <p className="contact-label">Order Now</p>

              <a href="tel:+233123456789" className="body-1 contact-number hover-underline">
                +233-123-456-789
              </a>
            </div>
          </nav>

          <button
            onClick={() => setIsCartOpen(true)}
            className="btn btn-secondary"
            style={{ position: 'relative' }}
          >
            <span className="text text-1">
              <IonIcon name="bag-outline" />
              Cart
            </span>
            <span className="text text-2" aria-hidden="true">
              <IonIcon name="bag-outline" />
              Cart
            </span>
            {cartCount > 0 && (
              <span className="cart-badge">
                {cartCount}
              </span>
            )}
          </button>

          <button 
            className={`nav-open-btn ${isNavOpen ? 'active' : ''}`}
            aria-label="open menu" 
            onClick={() => setIsNavOpen(true)}
          >
            <span className="line line-1"></span>
            <span className="line line-2"></span>
            <span className="line line-3"></span>
          </button>

          <div 
            className={`overlay ${isNavOpen ? 'active' : ''}`}
            onClick={() => setIsNavOpen(false)}
          ></div>
        </div>
      </header>
    </>
  );
}
