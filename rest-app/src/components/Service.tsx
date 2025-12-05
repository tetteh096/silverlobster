import Image from 'next/image';

export default function Service() {
  return (
    <section className="section service bg-black-10 text-center" aria-label="service">
      <div className="container">
        <p className="section-subtitle label-2">Flavors For Royalty</p>

        <h2 className="headline-1 section-title">We Offer Top Notch</h2>

        <p className="section-text">
          Experience authentic Ghanaian cuisine prepared with fresh ingredients and traditional recipes passed down through generations.
        </p>

        <ul className="grid-list">
          <li>
            <div className="service-card">
              <a href="#menu" className="has-before hover:shine">
                <figure className="card-banner img-holder" style={{ '--width': 285, '--height': 336 } as any}>
                  <Image src="/images/service-1.jpg" width={285} height={336} loading="lazy" alt="Breakfast" className="img-cover" />
                </figure>
              </a>

              <div className="card-content">
                <h3 className="title-4 card-title">
                  <a href="#menu">Breakfast</a>
                </h3>

                <a href="#menu" className="btn-text hover-underline label-2">View Menu</a>
              </div>
            </div>
          </li>

          <li>
            <div className="service-card">
              <a href="#menu" className="has-before hover:shine">
                <figure className="card-banner img-holder" style={{ '--width': 285, '--height': 336 } as any}>
                  <Image src="/images/service-2.jpg" width={285} height={336} loading="lazy" alt="Main Dishes" className="img-cover" />
                </figure>
              </a>

              <div className="card-content">
                <h3 className="title-4 card-title">
                  <a href="#menu">Main Dishes</a>
                </h3>

                <a href="#menu" className="btn-text hover-underline label-2">View Menu</a>
              </div>
            </div>
          </li>

          <li>
            <div className="service-card">
              <a href="#menu" className="has-before hover:shine">
                <figure className="card-banner img-holder" style={{ '--width': 285, '--height': 336 } as any}>
                  <Image src="/images/service-3.jpg" width={285} height={336} loading="lazy" alt="Drinks" className="img-cover" />
                </figure>
              </a>

              <div className="card-content">
                <h3 className="title-4 card-title">
                  <a href="#menu">Drinks</a>
                </h3>

                <a href="#menu" className="btn-text hover-underline label-2">View Menu</a>
              </div>
            </div>
          </li>
        </ul>

        <Image src="/images/shape-1.png" width={246} height={412} loading="lazy" alt="shape" className="shape shape-1 move-anim" />
        <Image src="/images/shape-2.png" width={343} height={345} loading="lazy" alt="shape" className="shape shape-2 move-anim" />
      </div>
    </section>
  );
}

