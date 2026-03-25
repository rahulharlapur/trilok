'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { HERO_BANNERS } from '@/constants';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export default function HeroBanner() {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const totalSlides = HERO_BANNERS.length;

  const goToSlide = useCallback((index: number) => {
    if (isTransitioning) return;
    setIsTransitioning(true);
    setCurrentSlide(index);
    setTimeout(() => setIsTransitioning(false), 500);
  }, [isTransitioning]);

  const nextSlide = useCallback(() => {
    goToSlide((currentSlide + 1) % totalSlides);
  }, [currentSlide, totalSlides, goToSlide]);

  const prevSlide = useCallback(() => {
    goToSlide((currentSlide - 1 + totalSlides) % totalSlides);
  }, [currentSlide, totalSlides, goToSlide]);

  // Auto-play
  useEffect(() => {
    if (!isPlaying) return;
    const interval = setInterval(nextSlide, 5000);
    return () => clearInterval(interval);
  }, [isPlaying, nextSlide]);

  const currentBanner = HERO_BANNERS[currentSlide];

  return (
    <section className="relative" aria-label="Promotional banners">
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Main Banner */}
          <div className="flex-1">
            <div 
              className="relative overflow-hidden rounded-2xl h-[380px]"
              style={{ backgroundColor: currentBanner.backgroundColor }}
            >
              {/* Banner Content */}
              <div className="absolute inset-0 flex">
                {/* Left Content */}
                <div className="w-1/2 p-8 flex flex-col justify-center z-10">
                  {/* Badges */}
                  {currentBanner.badges && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {currentBanner.badges.map((badge, index) => (
                        <span
                          key={index}
                          className="px-3 py-1 rounded-full text-sm font-semibold"
                          style={{ 
                            backgroundColor: badge.backgroundColor || '#ffd700',
                            color: '#333'
                          }}
                        >
                          {badge.text}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Title */}
                  <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-gray-900 mb-4 leading-tight">
                    {currentBanner.title}
                  </h2>

                  {/* Subtitle */}
                  {currentBanner.subtitle && (
                    <p className="text-lg text-gray-700 mb-4">
                      {currentBanner.subtitle}
                    </p>
                  )}

                  {/* Promo Code */}
                  {currentBanner.promoCode && (
                    <div className="mb-4">
                      <span className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-gray-300">
                        <span className="text-sm">Use code</span>
                        <span className="font-bold">{currentBanner.promoCode}</span>
                        <button className="text-gray-500 hover:text-gray-700">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                          </svg>
                        </button>
                      </span>
                    </div>
                  )}

                  {/* Disclaimer */}
                  {currentBanner.disclaimer && (
                    <p className="text-xs text-gray-600 mb-4">
                      {currentBanner.disclaimer}
                    </p>
                  )}

                  {/* CTA Button */}
                  <div>
                    <Button variant="secondary" size="md">
                      <Link href={currentBanner.ctaHref}>
                        {currentBanner.ctaText}
                      </Link>
                    </Button>
                  </div>
                </div>

                {/* Right Image */}
                <div className="w-1/2 relative">
                  <div className="absolute inset-0 bg-gradient-to-l from-transparent to-transparent" />
                  {/* Placeholder for image - can be replaced with actual images */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-64 h-64 bg-white/30 rounded-full flex items-center justify-center">
                      <span className="text-6xl">🛒</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Navigation Arrows */}
              <button
                onClick={prevSlide}
                className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors z-20"
                aria-label="Previous slide"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={nextSlide}
                className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 bg-white rounded-full shadow-md flex items-center justify-center hover:bg-gray-50 transition-colors z-20"
                aria-label="Next slide"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            {/* Slide Controls */}
            <div className="flex items-center justify-center gap-4 mt-4">
              <span className="text-sm text-gray-600">
                {currentSlide + 1} / {totalSlides}
              </span>
              
              <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                aria-label={isPlaying ? 'Pause slideshow' : 'Play slideshow'}
              >
                {isPlaying ? (
                  <Pause className="w-5 h-5" />
                ) : (
                  <Play className="w-5 h-5" />
                )}
              </button>

              <div className="flex gap-1">
                <button
                  onClick={prevSlide}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Previous"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={nextSlide}
                  className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                  aria-label="Next"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Sidebar - Desktop Only */}
          <aside className="hidden lg:block w-80 shrink-0">
            <div className="bg-white border border-gray-200 rounded-2xl p-6 h-full">
              <h3 className="text-lg font-semibold mb-2">Welcome to Trilok</h3>
              <p className="text-sm text-gray-600 mb-4">Get the most out of your shop</p>
              <Link 
                href="/account" 
                className="text-[#006400] hover:underline text-sm font-medium"
              >
                Log in or sign up
              </Link>

              <div className="mt-6 space-y-3">
                {[
                  { label: 'Catalogue', badge: 'New', icon: '📰', href: '/catalogue' },
                  { label: 'All Specials & Offers', icon: '🏷️', href: '/specials' },
                  { label: 'Ways to Shop', icon: '🛒', href: '/ways-to-shop' },
                  { label: 'Health +Pharmacy', icon: '💊', href: '/pharmacy' },
                  { label: 'Plan with Lists', icon: '📋', href: '/lists' },
                  { label: 'Trilok Home', icon: '🏠', href: '/home-essentials' },
                ].map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors border border-gray-100"
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-xl">{item.icon}</span>
                      <span className="text-sm font-medium">{item.label}</span>
                    </div>
                    {item.badge && (
                      <span className="px-2 py-0.5 bg-[#006400] text-white text-xs rounded">
                        {item.badge}
                      </span>
                    )}
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
