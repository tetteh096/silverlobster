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
            <Link href="/" className="logo" aria-label="Silver Lobster - Home">
              <Image
                src="/images/Logo-Silver-Lobster-150x150.png"
                alt="Silver Lobster"
                width={120}
                height={120}
                className="h-20 w-auto"
              />
            </Link>

            <a 
              href="mailto:info@silverlobster.com" 
              className="body-4 contact-link"
              style={{ marginBlock: '6px' }}
            >
              info@silverlobster.com
            </a>

            <div className="flex flex-col items-center justify-center" style={{ marginBlock: '6px' }}>
              <p className="body-4" style={{ marginBottom: '4px' }}>
                Order Now: 0241175180 / 0241175835 / 0241175927
              </p>
              <a 
                href="tel:0241175180" 
                className="body-4 contact-link"
              >
                WhatsApp: 0241175180
              </a>
            </div>

            <p className="body-4" style={{ marginBlockStart: '6px' }}>
              Open : 08:00 am - 10:00 pm
            </p>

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
