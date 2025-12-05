import Image from 'next/image';

export default function Footer() {
  return (
    <footer className="footer section has-bg-image text-center"
      style={{ backgroundImage: 'url(/images/footer-bg.jpg)' }}>
      <div className="container">
        <div className="footer-top grid-list">
          <div className="footer-brand has-before has-after">
            <a href="#" className="logo">
              <Image src="/images/logo.svg" width={160} height={50} loading="lazy" alt="Cravings Ghana" />
            </a>

            <address className="body-4">
              East Legon, Accra, Ghana
            </address>

            <a href="mailto:info@cravingsghana.com" className="body-4 contact-link">info@cravingsghana.com</a>

            <a href="tel:+233123456789" className="body-4 contact-link">Order Now : +233-123-456-789</a>

            <p className="body-4">
              Open : 08:00 am - 10:00 pm
            </p>

            <div className="wrapper">
              <div className="separator"></div>
              <div className="separator"></div>
              <div className="separator"></div>
            </div>

            <p className="title-1">Get News & Offers</p>

            <p className="label-1">
              Subscribe us & Get <span className="span">25% Off.</span>
            </p>

            <form action="" className="input-wrapper">
              <div className="icon-wrapper">
                <ion-icon name="mail-outline" aria-hidden="true"></ion-icon>
                <input type="email" name="email_address" placeholder="Your email" autoComplete="off" className="input-field" />
              </div>

              <button type="submit" className="btn btn-secondary">
                <span className="text text-1">Subscribe</span>
                <span className="text text-2" aria-hidden="true">Subscribe</span>
              </button>
            </form>
          </div>

          <ul className="footer-list">
            <li>
              <a href="#home" className="label-2 footer-link hover-underline">Home</a>
            </li>
            <li>
              <a href="#menu" className="label-2 footer-link hover-underline">Menu</a>
            </li>
            <li>
              <a href="#about" className="label-2 footer-link hover-underline">About Us</a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">Contact</a>
            </li>
          </ul>

          <ul className="footer-list">
            <li>
              <a href="#" className="label-2 footer-link hover-underline">Facebook</a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">Instagram</a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">Twitter</a>
            </li>
            <li>
              <a href="#" className="label-2 footer-link hover-underline">WhatsApp</a>
            </li>
          </ul>
        </div>

        <div className="footer-bottom">
          <p className="copyright">
            &copy; {new Date().getFullYear()} Cravings Ghana. All Rights Reserved
          </p>
        </div>
      </div>
    </footer>
  );
}
