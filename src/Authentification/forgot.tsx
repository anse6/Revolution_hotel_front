import React, { useState, useEffect } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Package,
  CreditCard,
  BarChart3,
  Users,
  TrendingUp,
  Zap,
  Star,
  Heart,
} from "lucide-react";
import logo from "./../assets/logo.png";

// ──────────────────────────────────────────────────────────────
// Types
// ──────────────────────────────────────────────────────────────
interface Slide {
  icon: React.ElementType;
  title: string;
  subtitle: string;
  gradient: string;
  particles: number;
}

interface SlideContentProps {
  slide: Slide;
  isActive: boolean;
}

// ──────────────────────────────────────────────────────────────
// Particules flottantes
// ──────────────────────────────────────────────────────────────
const FloatingParticles: React.FC<{ count: number; gradient: string }> = ({
  count,
  gradient,
}) => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(count)].map((_, i) => (
      <div
        key={i}
        className={`absolute w-2 h-2 bg-gradient-to-r ${gradient} rounded-full opacity-30 animate-pulse`}
        style={{
          left: `${Math.random() * 100}%`,
          top: `${Math.random() * 100}%`,
          animationDelay: `${Math.random() * 2}s`,
          animationDuration: `${3 + Math.random() * 3}s`,
        }}
      />
    ))}
  </div>
);

// ──────────────────────────────────────────────────────────────
// SlideContent SANS indicateurs (corrigé)
// ──────────────────────────────────────────────────────────────
const SlideContent: React.FC<SlideContentProps> = ({ slide, isActive }) => {
  const IconComponent = slide.icon;

  return (
    <div
      className={`absolute inset-0 transition-all duration-500 ease-in-out ${
        isActive ? "opacity-100 translate-x-0" : "opacity-0 translate-x-8"
      }`}
    >
      <div
        className={`relative h-full bg-gradient-to-br ${slide.gradient} rounded-3xl p-8 shadow-2xl overflow-hidden`}
      >
        <FloatingParticles count={slide.particles} gradient={slide.gradient} />

        {/* Effet brillance */}
        <div className="absolute -top-4 -right-4 w-24 h-24 bg-white opacity-10 rounded-full animate-ping" />
        <div className="absolute top-8 right-8 w-16 h-16 bg-white opacity-5 rounded-full animate-pulse" />

        <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
          <div className="mb-6 p-4 bg-white/20 rounded-2xl backdrop-blur-sm animate-bounce">
            <IconComponent size={48} className="text-white drop-shadow-lg" />
          </div>

          <h3 className="text-2xl font-bold mb-2 text-center drop-shadow-lg">
            {slide.title}
          </h3>
          <p className="text-lg opacity-90 text-center leading-relaxed px-4">
            {slide.subtitle}
          </p>
        </div>
      </div>
    </div>
  );
};

// ──────────────────────────────────────────────────────────────
// Données des slides
// ──────────────────────────────────────────────────────────────
const slides: Slide[] = [
  {
    icon: Users,
    title: "Gestion Clientèle",
    subtitle: "Check-in/out automatisé",
    gradient: "from-purple-500 to-pink-500",
    particles: 8,
  },
  {
    icon: Package,
    title: "Réservations",
    subtitle: "Système centralisé",
    gradient: "from-purple-600 to-indigo-500",
    particles: 6,
  },
  {
    icon: CreditCard,
    title: "Facturation",
    subtitle: "Paiements simplifiés",
    gradient: "from-pink-500 to-rose-500",
    particles: 7,
  },
  {
    icon: BarChart3,
    title: "Reporting",
    subtitle: "Analytics en temps réel",
    gradient: "from-indigo-500 to-purple-600",
    particles: 9,
  },
  {
    icon: Star,
    title: "Services Premium",
    subtitle: "Expérience 5 étoiles",
    gradient: "from-amber-400 to-orange-500",
    particles: 5,
  },
];

// ──────────────────────────────────────────────────────────────
// Composant principal
// ──────────────────────────────────────────────────────────────
const Forgot: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsAnimating(false), 600);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsAnimating(false), 600);
  };

  // Auto-advance toutes les 4.5 secondes
  useEffect(() => {
    const interval = setInterval(nextSlide, 4500);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden flex justify-center p-6 mt-20 sm:mt-32 md:mt-36">
        <img
          src={logo}
          alt="Logo"
          className="w-28 h-28 sm:w-32 sm:h-32 animate-bounce-slow"
        />
      </div>

      {/* Tablet */}
      <div className="hidden lg:flex xl:hidden flex-col w-32 bg-purple-800 h-screen fixed right-0 top-0 items-center pt-8 shadow-2xl">
        <div className="mb-8">
          <img src={logo} alt="Logo" className="w-24 h-24" />
        </div>
        <div className="flex-grow flex items-center">
          <div className="w-20 h-32 bg-gradient-to-br from-blue-400 to-purple-500 rounded-xl flex items-center justify-center shadow-lg">
            {React.createElement(slides[currentSlide].icon, {
              size: 28,
              className: "text-white animate-pulse",
            })}
          </div>
        </div>
      </div>

      {/* Desktop (xl+) */}
      <div className="hidden xl:flex flex-col w-96 bg-purple-800 h-screen fixed right-0 top-0 shadow-2xl overflow-hidden">
        {/* Logo */}
        <div className="flex justify-center p-8">
          <img src={logo} alt="Logo" className="w-40 h-40" />
        </div>

        {/* Texte principal */}
        <div className="flex-grow flex flex-col justify-center items-center px-8 text-center">
          <h2 className="text-white text-3xl font-bold mb-4">
            Boostez votre Business
          </h2>
          <p className="text-purple-200 text-xl font-semibold mb-2">
            La solution digitale
          </p>
          <p className="text-purple-300 text-lg">
            pour la gestion hôtelière moderne
          </p>

          {/* Stats */}
          <div className="mt-10 grid grid-cols-3 gap-6">
            {[
              { icon: TrendingUp, value: "95%", label: "Satisfaction" },
              { icon: Zap, value: "24/7", label: "Support" },
              { icon: Heart, value: "100+", label: "Hôtels" },
            ].map((stat, i) => (
              <div key={i} className="text-center group">
                <div className="w-14 h-14 mx-auto mb-3 bg-gradient-to-br from-purple-400 to-pink-400 rounded-xl flex items-center justify-center shadow-xl group-hover:scale-110 transition">
                  <stat.icon size={24} className="text-white" />
                </div>
                <div className="text-2xl font-bold text-white">
                  {stat.value}
                </div>
                <div className="text-sm text-purple-200">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Carrousel */}
        <div className="relative h-96 mx-8 mb-8">
          <button
            onClick={prevSlide}
            disabled={isAnimating}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition disabled:opacity-50"
          >
            <ChevronLeft className="text-purple-700" />
          </button>

          <button
            onClick={nextSlide}
            disabled={isAnimating}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-12 h-12 bg-white rounded-full shadow-2xl flex items-center justify-center hover:scale-110 transition disabled:opacity-50"
          >
            <ChevronRight className="text-purple-700" />
          </button>

          {/* Slides */}
          <div className="relative h-full overflow-hidden rounded-3xl">
            {slides.map((slide, index) => (
              <SlideContent
                key={index}
                slide={slide}
                isActive={index === currentSlide}
              />
            ))}
          </div>

          {/* INDICATEURS DE SLIDE (ici, où currentSlide existe !) */}
          <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex space-x-2 z-20">
            {slides.map((_, index) => (
              <div
                key={index}
                className={`w-2 h-2 rounded-full transition-all duration-300 ${
                  index === currentSlide ? "bg-white scale-125" : "bg-white/40"
                }`}
              />
            ))}
          </div>

          {/* Glow */}
          <div className="absolute -bottom-4 left-1/2 -translate-x-1/2 w-48 h-8 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur-3xl opacity-50" />
        </div>
      </div>

      {/* Animation bounce lente */}
      <style>{`
        @keyframes bounce-slow {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-12px); }
        }
        .animate-bounce-slow {
          animation: bounce-slow 4s ease-in-out infinite;
        }
      `}</style>
    </>
  );
};

export default Forgot;
