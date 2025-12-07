import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import StatCard from './StatsCard';
import type { StatCardProps } from './StatsCard';

type StatsCarouselProps = {
  stats: StatCardProps[];
};

const StatsCarousel: React.FC<StatsCarouselProps> = ({ stats }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  
  const goToSlide = (index: number) => {
    if (index < 0) {
      setCurrentSlide(stats.length - 1);
    } else if (index >= stats.length) {
      setCurrentSlide(0);
    } else {
      setCurrentSlide(index);
    }
  };
  
  useEffect(() => {
    if (carouselRef.current) {
      carouselRef.current.scrollTo({
        left: currentSlide * carouselRef.current.offsetWidth,
        behavior: 'smooth'
      });
    }
  }, [currentSlide]);

  return (
    <div className="relative">
      <div 
        ref={carouselRef}
        className="flex overflow-hidden snap-x snap-mandatory scroll-smooth space-x-4"
      >
        {stats.map((stat, index) => (
          <div key={index} className="w-full flex-shrink-0 snap-center px-1">
            <StatCard {...stat} />
          </div>
        ))}
      </div>
    
      {/* Boutons de navigation */}
      <button 
        onClick={() => goToSlide(currentSlide - 1)}
        className="absolute left-0 top-1/2 -translate-y-1/2 -translate-x-2 bg-white rounded-full p-1 shadow-md"
        aria-label="Précédent"
      >
        <ChevronLeft size={20} />
      </button>
    
      <button 
        onClick={() => goToSlide(currentSlide + 1)}
        className="absolute right-0 top-1/2 -translate-y-1/2 translate-x-2 bg-white rounded-full p-1 shadow-md"
        aria-label="Suivant"
      >
        <ChevronRight size={20} />
      </button>
    
      {/* Indicateurs de pagination */}
      <div className="flex justify-center mt-4 space-x-2">
        {stats.map((_, index) => (
          <button
            key={index}
            onClick={() => goToSlide(index)}
            className={`w-2 h-2 rounded-full ${
              currentSlide === index ? 'bg-blue-500' : 'bg-gray-300'
            }`}
            aria-label={`Aller au slide ${index + 1}`}
          />
        ))}
      </div>
    </div>
  );
};

export default StatsCarousel;