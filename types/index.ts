// Product types
export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  image: string;
  category: string;
  unit: string;
  badge?: ProductBadge;
  discount?: string;
  isOnSale?: boolean;
}

export interface ProductBadge {
  text: string;
  type: 'specials' | 'new' | 'sale' | 'everyday-market' | 'half-price';
}

// Category types
export interface Category {
  id: string;
  name: string;
  href: string;
  icon?: string;
}

// Navigation types
export interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
  children?: NavItem[];
}

// Banner/Carousel types
export interface Banner {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  ctaText: string;
  ctaHref: string;
  image: string;
  backgroundColor: string;
  promoCode?: string;
  disclaimer?: string;
  badges?: BannerBadge[];
}

export interface BannerBadge {
  text: string;
  icon?: string;
  backgroundColor?: string;
}

// Deal Card types
export interface DealCard {
  id: string;
  title: string;
  description: string;
  image: string;
  ctaText: string;
  ctaHref: string;
  tags: DealTag[];
  priceDisplay?: PriceDisplay;
}

export interface DealTag {
  text: string;
  backgroundColor: string;
  textColor?: string;
}

export interface PriceDisplay {
  type: 'single' | 'multi-buy' | 'percentage';
  price?: number;
  quantity?: number;
  percentage?: number;
  unit?: string;
}

// Sidebar Quick Link types
export interface QuickLink {
  title: string;
  href: string;
  icon: string;
  badge?: string;
}

// Cart types
export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  totalItems: number;
  totalPrice: number;
}

// User types
export interface User {
  id: string;
  name: string;
  email: string;
  role: 'CUSTOMER' | 'ADMIN';
  isLoggedIn: boolean;
}
