import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { ChevronLeft, ChevronRight, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { apiUrl, assetUrl } from '../config/api';

const HeroBanner = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [slides, setSlides] = useState([]);
  const [loading, setLoading] = useState(true);
  const [imageErrors, setImageErrors] = useState({});
  const [showContent, setShowContent] = useState(false);

  const getImageUrl = useCallback((slide) => {
    if (!slide.image) return null;
    return assetUrl(slide.image);
  }, []);

  const preloadImages = useCallback((slidesData) => {
    const imagePromises = slidesData.map((slide) => {
      return new Promise((resolve) => {
        const imageUrl = getImageUrl(slide);
        if (!imageUrl) {
          resolve({ success: true, slideId: slide._id });
          return;
        }
        const img = new Image();
        img.onload = () => resolve({ success: true, slideId: slide._id });
        img.onerror = () => {
          setImageErrors((prev) => ({ ...prev, [slide._id]: true }));
          resolve({ success: false, slideId: slide._id });
        };
        img.src = imageUrl;
      });
    });

    Promise.race([
      imagePromises[0] || Promise.resolve(),
      new Promise((resolve) => setTimeout(resolve, 1000)),
    ]).then(() => {
      setShowContent(true);
    });

    return Promise.allSettled(imagePromises);
  }, [getImageUrl]);

  const loadFallbackContent = useCallback(() => {
    setSlides([
      {
        _id: 'fallback-1',
        title: 'Welcome to St. Francis Catholic Church',
        subtitle: 'Oregun, Ikeja, Lagos',
        description:
          'A vibrant Catholic community in the Archdiocese of Lagos dedicated to worship, fellowship, and service.',
        image: null,
        cta: {
          primary: { text: 'Mass Schedule', link: '/#mass-times' },
          secondary: { text: 'About Our Parish', link: '/about' },
        },
      },
    ]);
  }, []);

  useEffect(() => {
    const fetchSlides = async (retryCount = 0) => {
      const maxRetries = 3;
      const retryDelay = 1000 * Math.pow(2, retryCount);

      try {
        setLoading(true);
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 10000);

        const response = await fetch(apiUrl('/api/hero-slides'), {
          method: 'GET',
          headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
          },
          signal: controller.signal,
        });

        clearTimeout(timeoutId);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`);
        }

        const data = await response.json();

        if (data && data.length > 0) {
          setSlides(data);
          preloadImages(data);
        } else {
          loadFallbackContent();
          setShowContent(true);
        }
      } catch (error) {
        console.error(`Error fetching hero slides (attempt ${retryCount + 1}):`, error);

        if (retryCount < maxRetries) {
          setTimeout(() => fetchSlides(retryCount + 1), retryDelay);
          return;
        } else {
          loadFallbackContent();
          setShowContent(true);
        }
      } finally {
        if (retryCount >= maxRetries) {
          setLoading(false);
        }
      }
    };

    fetchSlides();
  }, [preloadImages, loadFallbackContent]);

  useEffect(() => {
    if (slides.length > 1 && showContent) {
      const timer = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 6000);
      return () => clearInterval(timer);
    }
  }, [slides.length, showContent]);

  const nextSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  }, [slides.length]);

  const goToSlide = useCallback((index) => {
    setCurrentSlide(index);
  }, []);

  const slideUrls = useMemo(() => {
    return slides.map((slide) => ({
      ...slide,
      imageUrl: getImageUrl(slide),
    }));
  }, [slides, getImageUrl]);

  const renderCtaLink = (cta, isPrimary) => {
    if (!cta?.text) return null;
    const rawLink = cta.link || (isPrimary ? '/#mass-times' : '/about');

    const classes = isPrimary
      ? 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-semibold text-sm sm:text-base shadow-lg transition-colors'
      : 'inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/40 text-white font-semibold text-sm sm:text-base transition-colors';

    if (rawLink.startsWith('/#') || rawLink.startsWith('#')) {
      const targetId = rawLink.replace(/^\/?#/, '');
      return (
        <a
          href={`#${targetId}`}
          onClick={(e) => {
            const el = document.getElementById(targetId);
            if (el) {
              e.preventDefault();
              el.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          className={classes}
        >
          {isPrimary ? <Clock size={18} /> : null}
          <span>{cta.text}</span>
          {!isPrimary ? <ArrowRight size={17} /> : null}
        </a>
      );
    }

    return (
      <Link to={rawLink} className={classes}>
        <span>{cta.text}</span>
        {!isPrimary ? <ArrowRight size={17} /> : null}
      </Link>
    );
  };

  if (loading && !showContent) {
    return (
      <section className="relative h-[78vh] min-h-[500px] max-h-[680px] bg-gradient-to-br from-amber-900 to-amber-950">
        <div className="relative z-10 h-full flex items-center">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full">
            <div className="max-w-3xl animate-pulse space-y-4">
              <div className="h-12 bg-white/20 rounded-lg w-3/4"></div>
              <div className="h-7 bg-white/15 rounded-lg w-1/2"></div>
              <div className="h-5 bg-white/10 rounded-lg w-full"></div>
              <div className="h-5 bg-white/10 rounded-lg w-2/3"></div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (slides.length === 0 && !loading) {
    return (
      <section className="relative h-[60vh] min-h-[420px] bg-gradient-to-br from-amber-900 to-amber-950 flex items-center justify-center">
        <div className="text-center text-white px-4">
          <h2 className="text-3xl font-bold mb-3">Welcome to St. Francis Catholic Church</h2>
          <p className="text-amber-100">Oregun, Ikeja, Lagos</p>
        </div>
      </section>
    );
  }

  return (
    <section className="relative h-[78vh] min-h-[520px] max-h-[680px] overflow-hidden bg-amber-950">
      <div className="relative h-full">
        {slideUrls.map((slide, index) => {
          const hasImageError = imageErrors[slide._id] || !slide.imageUrl;
          const isActive = index === currentSlide;
          const isNext = index === (currentSlide + 1) % slides.length;
          const isPrev = index === (currentSlide - 1 + slides.length) % slides.length;

          return (
            <div
              key={slide._id}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                isActive ? 'opacity-100 z-20' : isNext || isPrev ? 'opacity-0 z-10' : 'opacity-0 z-0'
              }`}
              style={{
                display: isActive || isNext || isPrev ? 'block' : 'none',
              }}
            >
              <div className="absolute inset-0">
                {!hasImageError ? (
                  <img
                    src={slide.imageUrl}
                    alt={slide.title}
                    className="w-full h-full object-cover"
                    loading={isActive ? 'eager' : 'lazy'}
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-br from-amber-900 via-amber-800 to-stone-900" />
                )}
                <div className="absolute inset-0 bg-gradient-to-r from-stone-950/80 via-amber-950/60 to-black/35 z-10" />
              </div>

              <div className="relative z-30 h-full flex items-center">
                <div className="max-w-7xl mx-auto px-4 sm:px-20 w-full">
                  <div className="max-w-3xl">
                    {slide.subtitle && (
                      <p
                        className={`text-xs sm:text-sm uppercase tracking-[0.2em] text-amber-300 font-semibold mb-3 transition-all duration-700 ${
                          isActive ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
                        }`}
                      >
                        {slide.subtitle}
                      </p>
                    )}
                    <h1
                      className={`text-3xl sm:text-5xl md:text-6xl font-bold text-white mb-5 leading-tight drop-shadow-md transition-all duration-700 delay-75 ${
                        isActive ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                      }`}
                    >
                      {slide.title}
                    </h1>
                    {slide.description && (
                      <p
                        className={`text-base sm:text-lg text-amber-50/90 mb-8 max-w-2xl leading-relaxed transition-all duration-700 delay-150 ${
                          isActive ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                        }`}
                      >
                        {slide.description}
                      </p>
                    )}
                    <div
                      className={`flex flex-col sm:flex-row gap-3.5 transition-all duration-700 delay-200 ${
                        isActive ? 'translate-y-0 opacity-100' : 'translate-y-6 opacity-0'
                      }`}
                    >
                      {renderCtaLink(
                        slide.cta?.primary || { text: 'Mass Schedule', link: '/#mass-times' },
                        true
                      )}
                      {renderCtaLink(
                        slide.cta?.secondary || { text: 'About Our Parish', link: '/about' },
                        false
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={prevSlide}
            className="hidden sm:flex items-center justify-center absolute left-4 top-1/2 -translate-y-1/2 z-40 bg-black/30 hover:bg-amber-900/80 backdrop-blur-sm text-white w-11 h-11 rounded-full transition-colors border border-white/20"
            aria-label="Previous slide"
          >
            <ChevronLeft size={22} />
          </button>
          <button
            type="button"
            onClick={nextSlide}
            className="hidden sm:flex items-center justify-center absolute right-4 top-1/2 -translate-y-1/2 z-40 bg-black/30 hover:bg-amber-900/80 backdrop-blur-sm text-white w-11 h-11 rounded-full transition-colors border border-white/20"
            aria-label="Next slide"
          >
            <ChevronRight size={22} />
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-40 flex items-center space-x-2.5">
          {slides.map((_, index) => (
            <button
              key={index}
              type="button"
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-full transition-all ${
                index === currentSlide ? 'w-8 bg-amber-300' : 'w-2.5 bg-white/50 hover:bg-white/80'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}
    </section>
  );
};

export default HeroBanner;