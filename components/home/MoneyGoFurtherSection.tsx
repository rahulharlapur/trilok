'use client';

import Link from 'next/link';
import { ChevronRight } from 'lucide-react';

interface MoneyTip {
  id: string;
  title: string;
  description: string;
  image: string;
  href: string;
  backgroundColor: string;
}

const MONEY_TIPS: MoneyTip[] = [
  {
    id: '1',
    title: 'Specials',
    description: 'This week\'s best deals',
    image: '🏷️',
    href: '/specials',
    backgroundColor: '#e8f5e9',
  },
  {
    id: '2',
    title: 'Everyday Low Prices',
    description: 'Great prices every day',
    image: '💰',
    href: '/everyday-low-prices',
    backgroundColor: '#fff3e0',
  },
  {
    id: '3',
    title: 'Price Dropped',
    description: 'Products with reduced prices',
    image: '📉',
    href: '/price-dropped',
    backgroundColor: '#fce4ec',
  },
  {
    id: '4',
    title: 'Great Value',
    description: 'Quality at affordable prices',
    image: '⭐',
    href: '/great-value',
    backgroundColor: '#e3f2fd',
  },
];

export default function MoneyGoFurtherSection() {
  return (
    <section className="py-10 bg-white" aria-labelledby="money-section-heading">
      <div className="max-w-7xl mx-auto px-4">
        {/* Section Header */}
        <h2 
          id="money-section-heading" 
          className="text-2xl md:text-3xl font-bold text-gray-900 mb-6"
        >
          More ways to help your money go further
        </h2>

        {/* Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {MONEY_TIPS.map((tip) => (
            <Link
              key={tip.id}
              href={tip.href}
              className="group block rounded-xl overflow-hidden hover:shadow-lg transition-all duration-300"
              style={{ backgroundColor: tip.backgroundColor }}
            >
              <div className="p-6 h-40 flex flex-col">
                <span className="text-4xl mb-3">{tip.image}</span>
                <h3 className="font-semibold text-gray-900 group-hover:text-[#006400] transition-colors">
                  {tip.title}
                </h3>
                <p className="text-sm text-gray-600 mt-1">
                  {tip.description}
                </p>
                <div className="mt-auto flex items-center text-[#006400] text-sm font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                  Shop now
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
