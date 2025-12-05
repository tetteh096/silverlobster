import Image from 'next/image';

export default function Features() {
  return (
    <section className="section features text-center" aria-label="features">
      <div className="container">
        <p className="section-subtitle label-2">Why Choose Us</p>

        <h2 className="headline-1 section-title">Our Strength</h2>

        <ul className="grid-list">
          <li className="feature-item">
            <div className="feature-card">
              <div className="card-icon">
                <Image src="/images/features-icon-1.png" width={100} height={80} loading="lazy" alt="icon" />
              </div>

              <h3 className="title-2 card-title">Hygienic Food</h3>

              <p className="label-1 card-text">We maintain the highest standards of cleanliness and food safety in our kitchen.</p>
            </div>
          </li>

          <li className="feature-item">
            <div className="feature-card">
              <div className="card-icon">
                <Image src="/images/features-icon-2.png" width={100} height={80} loading="lazy" alt="icon" />
              </div>

              <h3 className="title-2 card-title">Fresh Ingredients</h3>

              <p className="label-1 card-text">Only the freshest, locally-sourced ingredients go into our authentic dishes.</p>
            </div>
          </li>

          <li className="feature-item">
            <div className="feature-card">
              <div className="card-icon">
                <Image src="/images/features-icon-3.png" width={100} height={80} loading="lazy" alt="icon" />
              </div>

              <h3 className="title-2 card-title">Skilled Chefs</h3>

              <p className="label-1 card-text">Our experienced chefs bring authentic Ghanaian cooking to every dish.</p>
            </div>
          </li>

          <li className="feature-item">
            <div className="feature-card">
              <div className="card-icon">
                <Image src="/images/features-icon-4.png" width={100} height={80} loading="lazy" alt="icon" />
              </div>

              <h3 className="title-2 card-title">Fast Delivery</h3>

              <p className="label-1 card-text">Quick and reliable delivery service right to your doorstep.</p>
            </div>
          </li>
        </ul>

        <Image src="/images/shape-7.png" width={208} height={178} loading="lazy" alt="shape" className="shape shape-1" />
        <Image src="/images/shape-8.png" width={120} height={115} loading="lazy" alt="shape" className="shape shape-2" />
      </div>
    </section>
  );
}

