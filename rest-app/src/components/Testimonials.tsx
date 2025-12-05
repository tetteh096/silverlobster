import Image from 'next/image';

export default function Testimonials() {
  return (
    <section 
      className="section testi text-center has-bg-image"
      style={{ backgroundImage: 'url(/images/testimonial-bg.jpg)' }} 
      aria-label="testimonials"
    >
      <div className="container">
        <div className="quote">"</div>

        <p className="headline-2 testi-text">
          The authentic Ghanaian flavors at Cravings are unmatched! Every dish reminds me of home. 
          The jollof rice is the best I've had outside of Ghana!
        </p>

        <div className="wrapper">
          <div className="separator"></div>
          <div className="separator"></div>
          <div className="separator"></div>
        </div>

        <div className="profile">
          <Image 
            src="/images/testi-avatar.jpg" 
            width={100} 
            height={100} 
            loading="lazy" 
            alt="Kofi Mensah"
            className="img"
          />

          <p className="label-2 profile-name">Kofi Mensah</p>
        </div>
      </div>
    </section>
  );
}

