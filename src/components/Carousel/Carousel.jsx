import React, { useState, useEffect } from 'react';
import styles from './Carousel.module.css';
import { ChevronLeft, ChevronRight } from 'react-feather';

const images = [
  'https://d2cva83hdk3bwc.cloudfront.net/Banner_TravisStreetOlive25_th.webp',
  'https://d2cva83hdk3bwc.cloudfront.net/Banner_AirChicagoLow_th.webp',
  'https://www.pictorem.com/uploads/collection/S/SO5PKP9NEK/900_Row-One-Brand_1977-adidas-basketball-shoe-ad-2.jpg',
  'https://www.footshop.eu/blog/wp-content/uploads/2020/02/H22443-adidasOriginals_SS20_SUPERSTAR_LOOK2_8_11_FTW_FOCUS_2_1280x720px-584886.jpg',
  'https://s3images.coroflot.com/user_files/individual_files/494449_LngVoXEJTXlVmBD0BVeVbLJwZ.jpg'
];

const Carousel = () => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const totalImages = images.length;

  // เลื่อนไปภาพ
  const nextSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex + 1) % totalImages);
  };

  const prevSlide = () => {
    setCurrentIndex((prevIndex) => (prevIndex - 1 + totalImages) % totalImages);
  };

  // Auto-play loop
  useEffect(() => {
    const interval = setInterval(nextSlide, 4000);
    return () => clearInterval(interval);
  }, [totalImages]);

  return (
    <div className={styles.carousel}>
      <div
        className={styles.slides}
        style={{ transform: `translateX(-${currentIndex * 100}%)` }}
      >
        {images.map((src, index) => (
          <div className={styles.slide} key={index}>
            
            <img src={src} alt={`Slide ${index + 1}`} className={styles.slideImage} />
            <div className={styles.slideOverlay}></div>
          </div>
        ))}
      </div>

      {/* Navigation Arrows */}
      <button 
        className={`${styles.arrow} ${styles.leftArrow}`} 
        onClick={prevSlide}
        aria-label="Previous Slide"
      >
        <ChevronLeft size={24} />
      </button>
      <button 
        className={`${styles.arrow} ${styles.rightArrow}`} 
        onClick={nextSlide}
        aria-label="Next Slide"
      >
        <ChevronRight size={24} />
      </button>

      {/* Navigation Dots */}
      <div className={styles.dots}>
        {images.map((_, index) => (
          <button
            key={index}
            className={`${styles.dot} ${index === currentIndex ? styles.activeDot : ''}`}
            onClick={() => setCurrentIndex(index)}
            aria-label={`Go to slide ${index + 1}`}
          ></button>
        ))}
      </div>
    </div>
  );
};

export default Carousel;
