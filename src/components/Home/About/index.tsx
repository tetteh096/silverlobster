"use client";
import React from "react";
import Image from "next/image";
import Link from "next/link";
import AnimatedWrapper from "@/components/Common/AnimatedWrapper";

const About = () => {
  return (
    <AnimatedWrapper animation="fade-in" delay={0}>
      <section className="section about" aria-labelledby="about-label" id="about">
      <div className="container">
        <div className="about-wrapper">
          <div className="about-content">
            <div className="content-inner">
              <div className="subtitle-wrapper">
                <span className="subtitle-line"></span>
                <p className="label-2 section-subtitle" id="about-label">
                  Our Story
                </p>
                <span className="subtitle-line"></span>
              </div>

              <h2 className="headline-1 section-title">
                Every Flavor Tells a Story
              </h2>

              <div className="text-wrapper">
                <p className="section-text">
                  We bring you authentic flavors and traditional recipes that have been passed down through generations. Every dish is prepared 
                  with love, fresh ingredients, and rich cultural heritage. From our kitchen to your table, we preserve traditional cooking methods 
                  to deliver an unforgettable dining experience.
                </p>
              </div>

              <div className="about-contact">
                <div className="contact-icon-wrapper">
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M4.7177 3.09215C5.94388 1.80121 7.9721 2.04307 8.98569 3.47665L10.2467 5.26014C11.0574 6.4068 10.9889 8.00097 10.0214 9.01965L9.7765 9.27743C9.77582 9.27921 9.7751 9.28115 9.77436 9.28323C9.76142 9.31959 9.7287 9.43538 9.7609 9.65513C9.82765 10.1107 10.1793 11.0364 11.607 12.5394C13.0391 14.0472 13.9078 14.4025 14.3103 14.4679C14.484 14.4961 14.5748 14.4716 14.6038 14.4614L15.0124 14.0312C15.8862 13.1113 17.2485 12.9301 18.347 13.5623L20.2575 14.662C21.8904 15.6019 22.2705 17.9011 20.9655 19.275L19.545 20.7705C19.1016 21.2373 18.497 21.6358 17.75 21.7095C15.9261 21.8895 11.701 21.655 7.27161 16.9917C3.13844 12.6403 2.35326 8.85538 2.25401 7.00615L2.92011 6.9704L2.25401 7.00615C2.20497 6.09248 2.61224 5.30879 3.1481 4.74464L4.7177 3.09215Z" 
                      stroke="currentColor" 
                      strokeWidth="2" 
                      strokeLinecap="round" 
                      strokeLinejoin="round"
                      fill="none"
                    />
                  </svg>
                </div>
                <div className="contact-info">
                  <div className="contact-label">
                    Order Through Call
                  </div>
                  <a href="tel:0208206982" className="body-1 contact-number hover-underline">
                    0208206982 / 0244256552
                  </a>
                </div>
              </div>

              <Link href="/shop-with-sidebar" className="btn btn-primary">
                <span className="text text-1">View Menu</span>
                <span className="text text-2" aria-hidden="true">View Menu</span>
              </Link>
            </div>
          </div>

          <figure className="about-banner">
            <div className="banner-main">
              <Image 
                src="/images/categories/main course.jpg" 
                loading="lazy" 
                alt="about banner"
                fill
                className="banner-image"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
              <div className="banner-overlay"></div>
            </div>

            <div className="abs-img abs-img-1">
              <div className="abs-img-wrapper">
                <Image 
                  src="/images/categories/grilled.jpg" 
                  loading="lazy" 
                  alt="grilled food"
                  fill
                  className="abs-image"
                  sizes="180px"
                />
              </div>
            </div>

            <div className="abs-img abs-img-2">
              <div className="abs-img-wrapper">
                <Image 
                  src="/images/categories/chicken.jpg" 
                  loading="lazy" 
                  alt="chicken dish"
                  fill
                  className="abs-image"
                  sizes="140px"
                />
              </div>
            </div>
          </figure>
        </div>
      </div>
    </section>
    </AnimatedWrapper>
  );
};

export default About;

