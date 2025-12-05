import Image from 'next/image';

export default function Events() {
  return (
    <section className="section event bg-black-10" aria-label="event">
      <div className="container">
        <p className="section-subtitle label-2 text-center">Recent Updates</p>

        <h2 className="section-title headline-1 text-center">Special Offers</h2>

        <ul className="grid-list">
          <li>
            <div className="event-card has-before hover:shine">
              <div className="card-banner img-holder" style={{ '--width': 350, '--height': 450 } as any}>
                <Image 
                  src="/images/event-1.jpg" 
                  width={350} 
                  height={450} 
                  loading="lazy"
                  alt="Weekend Special" 
                  className="img-cover"
                />

                <time className="publish-date label-2" dateTime="2024-12-01">Every Weekend</time>
              </div>

              <div className="card-content">
                <p className="card-subtitle label-2 text-center">Weekend Special</p>

                <h3 className="card-title title-2 text-center">
                  Family Feast Package - 20% Off
                </h3>
              </div>
            </div>
          </li>

          <li>
            <div className="event-card has-before hover:shine">
              <div className="card-banner img-holder" style={{ '--width': 350, '--height': 450 } as any}>
                <Image 
                  src="/images/event-2.jpg" 
                  width={350} 
                  height={450} 
                  loading="lazy"
                  alt="Lunch Special" 
                  className="img-cover"
                />

                <time className="publish-date label-2" dateTime="2024-12-01">Mon - Fri</time>
              </div>

              <div className="card-content">
                <p className="card-subtitle label-2 text-center">Lunch Special</p>

                <h3 className="card-title title-2 text-center">
                  Order 2 Get 1 Free Drink
                </h3>
              </div>
            </div>
          </li>

          <li>
            <div className="event-card has-before hover:shine">
              <div className="card-banner img-holder" style={{ '--width': 350, '--height': 450 } as any}>
                <Image 
                  src="/images/event-3.jpg" 
                  width={350} 
                  height={450} 
                  loading="lazy"
                  alt="New Dishes" 
                  className="img-cover"
                />

                <time className="publish-date label-2" dateTime="2024-12-15">New</time>
              </div>

              <div className="card-content">
                <p className="card-subtitle label-2 text-center">New Menu</p>

                <h3 className="card-title title-2 text-center">
                  Try Our New Dishes This Month
                </h3>
              </div>
            </div>
          </li>
        </ul>

        <a href="#menu" className="btn btn-primary">
          <span className="text text-1">View Full Menu</span>
          <span className="text text-2" aria-hidden="true">View Full Menu</span>
        </a>
      </div>
    </section>
  );
}

