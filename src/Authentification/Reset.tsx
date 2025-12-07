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

// ──────────────────────────────────────────────────────────────
// Composant principal
// ──────────────────────────────────────────────────────────────
const Reset: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [isAnimating, setIsAnimating] = useState<boolean>(false);

  const slides: Slide[] = [
    {
      icon: Users,
      title: "Gestion Clientèle",
      subtitle: "Check-in/out automatisé",
      gradient: "from-purple-600 to-pink-600",
      particles: 10,
    },
    {
      icon: Package,
      title: "Réservations",
      subtitle: "Système centralisé intelligent",
      gradient: "from-indigo-600 to-purple-600",
      particles: 8,
    },
    {
      icon: CreditCard,
      title: "Facturation",
      subtitle: "Paiements sécurisés instantanés",
      gradient: "from-pink-600 to-rose-600",
      particles: 9,
    },
    {
      icon: BarChart3,
      title: "Reporting",
      subtitle: "Analytics en temps réel",
      gradient: "from-purple-700 to-indigo-700",
      particles: 12,
    },
    {
      icon: Star,
      title: "Services Premium",
      subtitle: "Expérience 5 étoiles garantie",
      gradient: "from-amber-500 to-orange-600",
      particles: 7,
    },
  ];

  // ────── Particules flottantes ──────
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

  // ────── SlideContent : maintenant à l'intérieur → accès à currentSlide ──────
  const SlideContent: React.FC<{ slide: Slide; isActive: boolean }> = ({
    slide,
    isActive,
  }) => {
    const IconComponent = slide.icon;

    return (
      <div
        className={`absolute inset-0 transition-all duration-700 ease-in-out ${
          isActive ? "opacity-100 translate-x-0" : "opacity-0 translate-x-full"
        }`}
      >
        <div
          className={`relative h-full bg-gradient-to-br ${slide.gradient} rounded-3xl p-8 shadow-2xl overflow-hidden`}
        >
          <FloatingParticles count={slide.particles} gradient={slide.gradient} />

          <div className="absolute -top-6 -right-6 w-32 h-32 bg-white opacity-10 rounded-full animate-ping" />
          <div className="absolute top-12 right-12 w-20 h-20 bg-white opacity-5 rounded-full animate-pulse" />

          <div className="relative z-10 h-full flex flex-col items-center justify-center text-white">
            <div className="mb-8 p-6 bg-white/20 rounded-3xl backdrop-blur-md shadow-2xl animate-bounce">
              <IconComponent size={56} className="text-white drop-shadow-2xl" />
            </div>

            <h3 className="text-3xl font-bold mb-3 text-center drop-shadow-xl">
              {slide.title}
            </h3>
            <p className="text-xl text-center opacity-90 leading-relaxed px-6">
              {slide.subtitle}
            </p>

            {/* Indicateurs — maintenant currentSlide est accessible */}
            <div className="mt-10 flex gap-3">
              {slides.map((_, i) => (
                <div
                  key={i}
                  className={`h-3 rounded-full transition-all duration-500 ${
                    i === currentSlide ? "bg-white w-12" : "bg-white/40 w-3"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ────── Navigation carrousel ──────
  const nextSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev + 1) % slides.length);
    setTimeout(() => setIsAnimating(false), 700);
  };

  const prevSlide = () => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
    setTimeout(() => setIsAnimating(false), 700);
  };

  useEffect(() => {
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <>
      {/* Mobile */}
      <div className="lg:hidden flex justify-center py-20">
        <img src={logo} alt="Logo" className="w-40 h-40 animate-bounce" />
      </div>

      {/* Tablet */}
      <div className="hidden lg:flex xl:hidden flex-col w-32 bg-purple-800 h-screen fixed right-0 top-0 items-center pt-12 shadow-2xl">
        <img src={logo} alt="Logo" className="w-28 h-28 mb-12" />
        <div className="flex-1 flex items-center">
          <div className="w-24 h-40 bg-gradient-to-br from-purple-600 to-pink-600 rounded-2xl flex items-center justify-center shadow-2xl">
            {React.createElement(slides[currentSlide].icon, {
              size: 36,
              className: "text-white animate-pulse",
            })}
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="hidden xl:flex flex-col w-96 bg-gradient-to-br from-purple-900 via-purple-800 to-pink-900 h-screen fixed right-0 top-0 shadow-2xl overflow-hidden">
        <div className="p-12 text-center">
          <img src={logo} alt="Logo" className="w-52 h-52 mx-auto drop-shadow-2xl" />
        </div>

        <div className="flex-1 flex flex-col justify-center items-center text-center text-white px-10">
          <h2 className="text-5xl font-bold mb-6">Boostez votre hôtel</h2>
          <p className="text-2xl text-purple-200 mb-2">Solution digitale</p>
          <p className="text-xl text-purple-300">Gestion moderne & intuitive</p>
        </div>

        <div className="grid grid-cols-3 gap-10 px-12 mb-12">
          {[
            { icon: TrendingUp, value: "95%", label: "Satisfaction" },
            { icon: Zap, value: "24/7", label: "Support" },
            { icon: Heart, value: "150+", label: "Hôtels" },
          ].map((stat, i) => (
            <div key={i} className="text-center">
              <div className="w-20 h-20 mx-auto mb-4 bg-white/20 rounded-3xl flex items-center justify-center backdrop-blur-sm shadow-2xl hover:scale-110 transition">
                <stat.icon size={32} className="text-white" />
              </div>
              <div className="text-4xl font-bold">{stat.value}</div>
              <div className="text-purple-200 text-lg">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* Carrousel */}
        <div className="relative h-96 mx-10 mb-12">
          <button
            onClick={prevSlide}
            disabled={isAnimating}
            className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/20 backdrop-blur-md rounded-full shadow-2xl hover:bg-white/30 transition-all"
          >
            <ChevronLeft className="w-8 h-8 text-white" />
          </button>

          <button
            onClick={nextSlide}
            disabled={isAnimating}
            className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-14 h-14 bg-white/20 backdrop-blur-md rounded-full shadow-2xl hover:bg-white/30 transition-all"
          >
            <ChevronRight className="w-8 h-8 text-white" />
          </button>

          <div className="relative h-full overflow-hidden rounded-3xl shadow-2xl">
            {slides.map((slide, i) => (
              <SlideContent
                key={i}
                slide={slide}
                isActive={i === currentSlide}
              />
            ))}
          </div>

          <div className="absolute -bottom-10 left-1/2 -translate-x-1/2 w-80 h-20 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full blur-3xl opacity-60" />
        </div>
      </div>
    </>
  );
};

export default Reset;