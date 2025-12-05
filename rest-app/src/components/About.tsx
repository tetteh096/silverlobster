import Image from 'next/image';

export default function About() {
  return (
    <section className="section about text-center" aria-labelledby="about-label" id="about">
      <div className="container">
        <div className="about-content">
          <p className="label-2 section-subtitle" id="about-label">Our Story</p>

          <h2 className="headline-1 section-title">Every Flavor Tells a Story</h2>

          <p className="section-text">
            At Cravings Ghana, we bring you the authentic taste of Ghanaian cuisine. From the bustling streets of Accra to your table, 
            we preserve traditional recipes and cooking methods that have been passed down through generations. Every dish is prepared 
            with love, fresh ingredients, and the rich cultural heritage of Ghana.
          </p>

          <div className="contact-label">Order Through Call</div>

          <a href="tel:+233123456789" className="body-1 contact-number hover-underline">+233 123 456 789</a>

          <a href="#menu" className="btn btn-primary">
            <span className="text text-1">View Menu</span>
            <span className="text text-2" aria-hidden="true">View Menu</span>
          </a>
        </div>

        <figure className="about-banner">
          <Image 
            src="/images/about-banner.jpg" 
            width={570} 
            height={570} 
            loading="lazy" 
            alt="about banner"
            className="w-100" 
          />

          <div className="abs-img abs-img-1 has-before">
            <Image src="/images/about-abs-image.jpg" width={285} height={285} loading="lazy" alt="" className="w-100" />
          </div>

          <div className="abs-img abs-img-2 has-before">
            <Image src="/images/badge-2.png" width={133} height={134} loading="lazy" alt="" />
          </div>
        </figure>

        <Image src="/images/shape-3.png" width={197} height={194} loading="lazy" alt="" className="shape" />
      </div>
    </section>
  );
}

