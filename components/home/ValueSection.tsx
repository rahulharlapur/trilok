'use client';

import Link from 'next/link';
import { useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DEAL_CARDS } from '@/constants';
import { Button } from '@/components/ui/Button';
import type { DealCard } from '@/types';

interface DealCardProps {
  deal: DealCard;
}

function DealCardComponent({ deal }: DealCardProps) {
  const renderPriceDisplay = () => {
    if (!deal.priceDisplay) return null;

    switch (deal.priceDisplay.type) {
      case 'single':
        return (
          <div className="text-2xl font-bold text-gray-900">
            ${deal.priceDisplay.price}
            {deal.priceDisplay.unit && (
              <span className="text-base font-normal text-gray-600">/{deal.priceDisplay.unit}</span>
            )}
          </div>
        );
      case 'multi-buy':
        return (
          <div className="text-center">
            <div className="text-sm font-semibold text-gray-900">ANY {deal.priceDisplay.quantity}</div>
            <div className="text-sm text-gray-600">FOR</div>
            <div className="text-2xl font-bold text-gray-900">${deal.priceDisplay.price}</div>
            <div className="text-xs bg-[#ff6b00] text-white px-2 py-0.5 rounded mt-1">
              Buy more save more
            </div>
          </div>
        );
      case 'percentage':
        return (
          <div className="text-center">
            <div className="text-sm text-gray-600">Up to</div>
            <div className="text-3xl font-bold text-gray-900">{deal.priceDisplay.percentage}%</div>
            <div className="text-sm font-semibold text-gray-900">Off</div>
          </div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex-shrink-0 w-[280px] bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
      {/* Tags */}
      <div className="flex gap-0">
        {deal.tags.map((tag, index) => (
          <div
            key={index}
            className="flex-1 py-2 px-3 text-center text-sm font-semibold"
            style={{
              backgroundColor: tag.backgroundColor,
              color: tag.textColor || '#333',
            }}
          >
            {tag.text}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Price/Offer Display */}
        <div className="flex items-start gap-4 mb-4">
          <div className="flex-shrink-0">
            {renderPriceDisplay()}
          </div>
          
          {/* Product Image Placeholder */}
          <div className="flex-1 h-24 bg-gray-100 rounded-lg flex items-center justify-center">
            <span className="text-4xl">
              {deal.id === '1' ? '🍇' : 
               deal.id === '2' ? '🥩' : 
               deal.id === '3' ? '🍪' : 
               deal.id === '4' ? '💄' : '💊'}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="text-sm text-gray-600 mb-4 min-h-[40px]">
          {deal.description}
        </p>

        {/* CTA Button */}
        <Button variant="primary" size="md" className="w-full">
          <Link href={deal.ctaHref} className="w-full text-center">
            {deal.ctaText}
          </Link>
        </Button>
      </div>
    </div>
  );
}

export default function ValueSection() {
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const scroll = (direction: 'left' | 'right') => {
    if (!scrollContainerRef.current) return;
    const scrollAmount = 300;
    scrollContainerRef.current.scrollBy({
      left: direction === 'left' ? -scrollAmount : scrollAmount,
      behavior: 'smooth',
    });
  };

  return (
    <section className="py-10 bg-white" aria-labelledby="value-section-heading">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-6">
          <h2 
            id="value-section-heading" 
            className="text-2xl md:text-3xl font-bold text-gray-900"
          >
            Helping you find great value
          </h2>
          
          {/* Navigation Arrows for Desktop */}
          <div className="hidden md:flex gap-2">
            <button
              onClick={() => scroll('left')}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
              aria-label="Scroll left"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              onClick={() => scroll('right')}
              className="w-10 h-10 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50 transition-colors"
              aria-label="Scroll right"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Cards Container */}
        <div className="relative">
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar scroll-smooth"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {DEAL_CARDS.map((deal) => (
              <div key={deal.id} style={{ scrollSnapAlign: 'start' }}>
                <DealCardComponent deal={deal} />
              </div>
            ))}
          </div>
        </div>

        {/* See All Link */}
        <div className="mt-6 text-center">
          <Link 
            href="/specials" 
            className="text-[#006400] hover:underline font-medium inline-flex items-center gap-1"
          >
            View all specials
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
