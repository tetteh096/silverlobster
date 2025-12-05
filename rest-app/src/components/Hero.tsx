'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';

const slides = [
  {
    image: '/images/hero-slider-1.jpg',
    subtitle: 'Traditional & Authentic',
    title: 'For the love of\nGhanaian food',
    text: 'Come with family & feel the joy of mouthwatering Ghanaian cuisine',
  },
  {
    image: '/images/hero-slider-2.jpg',
    subtitle: 'Delightful Experience',
    title: 'Flavors Inspired by\nGhanaian Heritage',
    text: 'Experience the rich taste of authentic Ghanaian dishes',
  },
  {
    image: '/images/hero-slider-3.jpg',
    subtitle: 'Amazing & Delicious',
    title: 'Where every flavor\ntells a story',
    text: 'From Jollof to Banku, taste the heart of Ghana',
  },
];

export default function Hero() {
  const [currentSlide, setCurrentSlide] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 7000);

    return () => clearInterval(timer);
  }, []);

  const goToSlide = (index: number) => {
    setCurrentSlide((prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  return (
    <section className="hero text-center" aria-label="home" id="home">
      <ul className="hero-slider" data-hero-slider>
        {slides.map((slide, index) => (
          <li
            key={index}
            className={`slider-item ${index === currentSlide ? 'active' : ''}`}
            data-hero-slider-item
          >
            <div className="slider-bg">
              <Image
                src={slide.image}
                width={1880}
                height={950}
                alt=""
                className="img-cover"
                priority={index === 0}
              />
            </div>

            <p className="label-2 section-subtitle slider-reveal">{slide.subtitle}</p>

            <h1 className="display-1 hero-title slider-reveal">
              {slide.title.split('\n').map((line, i) => (
                <span key={i}>
                  {line}
                  {i === 0 && <br />}
                </span>
              ))}
            </h1>

            <p className="body-2 hero-text slider-reveal">{slide.text}</p>

            <a href="#menu" className="btn btn-primary slider-reveal">
              <span className="text text-1">View Our Menu</span>
              <span className="text text-2" aria-hidden="true">View Our Menu</span>
            </a>
          </li>
        ))}
      </ul>

      <button 
        className="slider-btn prev" 
        aria-label="slide to previous" 
        onClick={prevSlide}
      >
        <ion-icon name="chevron-back"></ion-icon>
      </button>

      <button 
        className="slider-btn next" 
        aria-label="slide to next" 
        onClick={goToSlide}
      >
        <ion-icon name="chevron-forward"></ion-icon>
      </button>

      <a href="#menu" className="hero-btn has-after">
        <Image src="/images/hero-icon.png" width={48} height={48} alt="booking icon" />
        <span className="label-2 text-center span">Order Now</span>
      </a>
    </section>
  );
}
