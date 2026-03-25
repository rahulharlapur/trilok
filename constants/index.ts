import { NavItem, Banner, DealCard, QuickLink, Category } from '@/types';

// Brand colors - Trilok uses green similar to Woolworths
export const COLORS = {
  primary: '#006400', // Dark green
  primaryLight: '#00a000',
  secondary: '#ffd700', // Gold/Yellow for accents
  accent: '#ff6b00', // Orange for sales
  background: '#ffffff',
  backgroundAlt: '#f5f5f5',
  text: '#333333',
  textLight: '#666666',
  border: '#e5e5e5',
  success: '#00a000',
  error: '#dc2626',
} as const;

// Navigation items
export const MAIN_NAV_ITEMS: NavItem[] = [
  { label: 'Browse products', href: '/products', hasDropdown: true },
  // { label: 'Specials & catalogue', href: '/specials', hasDropdown: true },
  // { label: 'Festive', href: '/festive', hasDropdown: true },
  // { label: 'Recipes & ideas', href: '/recipes', hasDropdown: true },
  { label: 'Get more value', href: '/value', hasDropdown: true },
  { label: 'Ways to shop', href: '/ways-to-shop', hasDropdown: true },
  { label: 'Help', href: '/help', hasDropdown: true },
];

export const SECONDARY_NAV_ITEMS: NavItem[] = [
  { label: 'Shop for business', href: '/business' },
  { label: 'Stores', href: '/stores' },
];

// Categories
export const CATEGORIES: Category[] = [
  { id: 'fruits-veg', name: 'Fruits & Vegetables', href: '/products/fruits-vegetables' },
  { id: 'dairy-eggs', name: 'Dairy & Eggs', href: '/products/dairy-eggs' },
  { id: 'meat-seafood', name: 'Meat & Seafood', href: '/products/meat-seafood' },
  { id: 'bakery', name: 'Bakery', href: '/products/bakery' },
  { id: 'pantry', name: 'Pantry', href: '/products/pantry' },
  { id: 'frozen', name: 'Frozen', href: '/products/frozen' },
  { id: 'drinks', name: 'Drinks', href: '/products/drinks' },
  { id: 'snacks', name: 'Snacks & Confectionery', href: '/products/snacks' },
  { id: 'health-beauty', name: 'Health & Beauty', href: '/products/health-beauty' },
  { id: 'household', name: 'Household', href: '/products/household' },
  { id: 'baby', name: 'Baby', href: '/products/baby' },
  { id: 'pet', name: 'Pet', href: '/products/pet' },
];

// Hero Banners
export const HERO_BANNERS: Banner[] = [
  {
    id: '1',
    title: 'Enjoy $0 delivery fee on your online shop of $150+',
    ctaText: 'Shop now',
    ctaHref: '/products',
    image: '/images/hero/delivery.jpg',
    backgroundColor: '#c8f7c5',
    promoCode: 'FREE',
    disclaimer: '*T&Cs and exclusions apply. Service fees may apply.',
    badges: [
      { text: '$0 Delivery Fee', backgroundColor: '#ffd700' },
      { text: '3x Points Boost', backgroundColor: '#ff6b00' },
    ],
  },
  {
    id: '2',
    title: 'Fresh Festival Specials - Up to 50% Off',
    subtitle: 'Stock up for the festivities',
    ctaText: 'Explore deals',
    ctaHref: '/specials',
    image: '/images/hero/festival.jpg',
    backgroundColor: '#fff3cd',
  },
  {
    id: '3',
    title: 'Farm Fresh Produce Daily',
    subtitle: 'Quality you can trust',
    ctaText: 'Shop fresh',
    ctaHref: '/products/fruits-vegetables',
    image: '/images/hero/fresh.jpg',
    backgroundColor: '#d4edda',
  },
];

// Deal Cards for "Helping you find great value" section
export const DEAL_CARDS: DealCard[] = [
  {
    id: '1',
    title: 'Fresh Specials',
    description: 'Shop this week\'s fresh specials',
    image: '/images/deals/grapes.jpg',
    ctaText: 'Shop now',
    ctaHref: '/specials/fresh',
    tags: [
      { text: 'Fresh Specials', backgroundColor: '#006400', textColor: '#fff' },
      { text: 'Fruit & Veg', backgroundColor: '#c8f7c5' },
    ],
    priceDisplay: { type: 'single', price: 99, unit: 'kg' },
  },
  {
    id: '2',
    title: 'Dinner Deals',
    description: 'Mix and save on dinner essentials',
    image: '/images/deals/dinner.jpg',
    ctaText: 'Shop now',
    ctaHref: '/specials/dinner',
    tags: [
      { text: 'Specials', backgroundColor: '#006400', textColor: '#fff' },
      { text: 'Dinner', backgroundColor: '#fff3cd' },
    ],
    priceDisplay: { type: 'multi-buy', price: 299, quantity: 2 },
  },
  {
    id: '3',
    title: 'Snacks & Confectionery',
    description: 'Time to stock up the snack cupboard',
    image: '/images/deals/snacks.jpg',
    ctaText: 'Shop now',
    ctaHref: '/specials/snacks',
    tags: [
      { text: 'Specials', backgroundColor: '#006400', textColor: '#fff' },
      { text: 'Snacks & Confectionery', backgroundColor: '#fce4ec' },
    ],
    priceDisplay: { type: 'percentage', percentage: 50 },
  },
  {
    id: '4',
    title: 'Beauty Deals',
    description: 'Plus $20 off when you spend $200 or more',
    image: '/images/deals/beauty.jpg',
    ctaText: 'Shop now',
    ctaHref: '/specials/beauty',
    tags: [
      { text: 'Everyday Market', backgroundColor: '#ffd700' },
      { text: 'Beauty', backgroundColor: '#fce4ec' },
    ],
    priceDisplay: { type: 'single', price: 200 },
  },
  {
    id: '5',
    title: 'Health & Wellness',
    description: 'Shop half price vitamins, health & wellness offers',
    image: '/images/deals/health.jpg',
    ctaText: 'Shop now',
    ctaHref: '/specials/health',
    tags: [
      { text: '½ Price', backgroundColor: '#006400', textColor: '#fff' },
      { text: 'Health & Wellness', backgroundColor: '#e8f5e9' },
    ],
  },
];

// Sidebar Quick Links
export const QUICK_LINKS: QuickLink[] = [
  { title: 'Catalogue', href: '/catalogue', icon: 'Newspaper', badge: 'New' },
  { title: 'All Specials & Offers', href: '/specials', icon: 'Tag' },
  { title: 'Ways to Shop', href: '/ways-to-shop', icon: 'ShoppingBag' },
  { title: 'Health +Pharmacy', href: '/pharmacy', icon: 'Plus' },
  { title: 'Plan with Lists', href: '/lists', icon: 'ClipboardList' },
  { title: 'Trilok Home', href: '/home-essentials', icon: 'Home' },
];

// Search placeholder animations
export const SEARCH_PLACEHOLDERS = [
  'Search for apples...',
  'Search for milk...',
  'Search for rice...',
  'Search for vegetables...',
  'Search for snacks...',
  'Search for dal...',
];

// Footer Links
export const FOOTER_LINKS = {
  shop: [
    { label: 'Browse Products', href: '/products' },
    { label: 'Specials', href: '/specials' },
    { label: 'New Products', href: '/new' },
  ],
  services: [
    { label: 'Delivery', href: '/delivery' },
    { label: 'Pick up', href: '/pickup' }
  ],
  about: [
    { label: 'About Trilok', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Corporate', href: '/corporate' },
    { label: 'Sustainability', href: '/sustainability' },
  ],
  help: [
    { label: 'Contact Us', href: '/contact' },
    { label: 'FAQs', href: '/faqs' },
    { label: 'Store Locator', href: '/stores' },
    { label: 'Returns Policy', href: '/returns' },
  ],
};

// Social Links
export const SOCIAL_LINKS = [
  { name: 'Facebook', href: 'https://facebook.com', icon: 'Facebook' },
  { name: 'Instagram', href: 'https://instagram.com', icon: 'Instagram' },
  { name: 'Twitter', href: 'https://twitter.com', icon: 'Twitter' },
  { name: 'YouTube', href: 'https://youtube.com', icon: 'Youtube' },
];
