'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

interface FeaturedItem {
  id: string;
  title: string;
  subtitle: string;
  ctaText: string;
  ctaHref: string;
  backgroundColor: string;
  borderColor: string;
  badge?: {
    text: string;
    backgroundColor: string;
  };
  icon: string;
}

const FEATURED_ITEMS: FeaturedItem[] = [
  {
    id: '1',
    title: 'Festive Specials Hair care and Grooming',
    subtitle: 'When you spend $200 or more\nT&Cs apply.',
    ctaText: 'Shop now',
    ctaHref: '/specials/hair-care',
    backgroundColor: '#fce4ec',
    borderColor: '#ffd700',
    badge: { text: '$20 Off', backgroundColor: '#006400' },
    icon: '💇',
  },
  {
    id: '2',
    title: 'Festive Specials Fragrances',
    subtitle: 'Scent-sational deals await!',
    ctaText: 'Shop now',
    ctaHref: '/specials/fragrances',
    backgroundColor: '#e8f5e9',
    borderColor: '#ffd700',
    badge: { text: 'Specials', backgroundColor: '#006400' },
    icon: '💐',
  },
  {
    id: '3',
    title: 'Festive Specials Skincare & Make up',
    subtitle: 'Glow from within.',
    ctaText: 'Shop now',
    ctaHref: '/specials/skincare',
    backgroundColor: '#f3e5f5',
    borderColor: '#ffd700',
    badge: { text: 'Specials', backgroundColor: '#006400' },
    icon: '✨',
  },
];

export default function FeaturedSection() {
  return (
    <section className="py-10 bg-[#f5f5f5]" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <p className="text-gray-600 mb-2">
          Over 400,000+ products at your fingertips from Everyday Market.
        </p>

        {/* Featured Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
          {FEATURED_ITEMS.map((item) => (
            <div
              key={item.id}
              className="relative overflow-hidden rounded-xl border-2 h-[300px] flex flex-col"
              style={{ 
                backgroundColor: item.backgroundColor,
                borderColor: item.borderColor,
              }}
            >
              {/* Badge */}
              {item.badge && (
                <div 
                  className="absolute top-4 right-4 px-3 py-1 rounded-md text-white text-sm font-semibold"
                  style={{ backgroundColor: item.badge.backgroundColor }}
                >
                  {item.badge.text}
                </div>
              )}

              {/* Everyday Market Badge */}
              <div className="absolute bottom-20 left-4 bg-[#ffd700] px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                <span className="text-[#006400]">everyday</span>
                <span className="bg-[#006400] text-white px-1 rounded text-[10px]">market</span>
                <span className="text-gray-500 text-[10px]">from Trilok</span>
              </div>

              {/* Content */}
              <div className="p-6 flex flex-col h-full">
                {/* Icon/Image */}
                <div className="flex-1 flex items-center justify-center">
                  <span className="text-6xl">{item.icon}</span>
                </div>

                {/* Text Content */}
                <div className="mt-auto">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 whitespace-pre-line mb-4">
                    {item.subtitle}
                  </p>
                  <Button variant="secondary" size="sm">
                    <Link href={item.ctaHref}>
                      {item.ctaText}
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
