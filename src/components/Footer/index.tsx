import React from "react";
import Image from "next/image";
import Link from "next/link";

const Footer = () => {
  const year = new Date().getFullYear();

  return (
    <footer 
      className="footer section has-bg-image text-center"
      style={{ 
        backgroundImage: 'url(/images/footer-bg.jpg)',
        backgroundColor: 'var(--footer-dark-2)',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      <div className="container">
        <div className="footer-top">
          <div className="footer-brand has-before has-after">
            <Link href="/" className="logo">
              <span className="text-3xl font-bold" style={{ color: 'var(--gold-crayola)' }}>
                silverlobster
              </span>
            </Link>

            <address className="body-4" style={{ fontStyle: 'normal', marginBlockEnd: '6px' }}>
              Your Restaurant Location
            </address>

            <a 
              href="mailto:info@silverlobster.com" 
              className="body-4 contact-link"
              style={{ marginBlock: '6px' }}
            >
              info@silverlobster.com
            </a>

            <a 
              href="tel:0208206982" 
              className="body-4 contact-link"
              style={{ marginBlock: '6px' }}
            >
              Order Now : 0208206982 / 0244256552
            </a>

            <p className="body-4" style={{ marginBlockStart: '6px' }}>
              Open : 08:00 am - 10:00 pm
            </p>

            <div className="wrapper">
              <div className="separator"></div>
              <div className="separator"></div>
              <div className="separator"></div>
            </div>

            <p className="title-1" style={{
              fontSize: 'var(--fontSize-title-1)',
              fontFamily: 'var(--fontFamily-forum)',
              color: 'var(--white)',
              marginBlockEnd: '10px',
              lineHeight: 'var(--lineHeight-2)'
            }}>
              Get News & Offers
            </p>

            <p className="label-1" style={{ marginBlockEnd: '30px' }}>
              Subscribe us & Get <span className="span" style={{ color: 'var(--white)' }}>25% Off.</span>
            </p>

            <form action="" className="input-wrapper">
              <div className="icon-wrapper">
                <svg
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                  style={{
                    position: 'absolute',
                    left: '15px',
                    color: 'var(--quick-silver)'
                  }}
                >
                  <path
                    d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <polyline
                    points="22,6 12,13 2,6"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <input 
                  type="email" 
                  name="email_address" 
                  placeholder="Your email" 
                  autoComplete="off" 
                  className="input-field"
                />
              </div>

              <button 
                type="submit" 
                className="btn btn-secondary"
              >
                Subscribe
              </button>
            </form>
          </div>

          <ul className="footer-list">
            <li>
              <Link href="/" className="label-2 footer-link hover-underline">
                Home
              </Link>
            </li>
            <li>
              <Link href="/shop-with-sidebar" className="label-2 footer-link hover-underline">
                Menu
              </Link>
            </li>
            <li>
              <Link href="/about" className="label-2 footer-link hover-underline">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="label-2 footer-link hover-underline">
                Contact
              </Link>
            </li>
          </ul>

          <ul className="footer-list">
            <li>
              <a href="#" className="label-2 footer-link hover-underline">
                Facebook
              </a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">
                Instagram
              </a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">
                Twitter
              </a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">
                WhatsApp
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            &copy; {year} silverlobster. All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
