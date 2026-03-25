'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect, useRef } from 'react';
import {
  Search,
  Menu,
  ShoppingCart,
  User,
  ChevronDown,
  MapPin,
  Clock,
  List,
  X,
  LogOut,
  Settings,
} from 'lucide-react';
import { MAIN_NAV_ITEMS, SEARCH_PLACEHOLDERS, CATEGORIES } from '@/constants';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/navigation';

type ProductSuggestion = {
  id: string;
  name: string;
  image: string;
};

export default function Navbar() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const userId = user?.id;
  const [searchPlaceholderIndex, setSearchPlaceholderIndex] = useState(0);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const [cartItemsCount, setCartItemsCount] = useState(0);
  const [cartTotalPrice, setCartTotalPrice] = useState(0);
  const [deliveryAddressLabel, setDeliveryAddressLabel] = useState('');
  const [suggestions, setSuggestions] = useState<ProductSuggestion[]>([]);
  const [isSearchLoading, setIsSearchLoading] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const accountRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  async function handleLogout() {
    await logout();
    setIsAccountOpen(false);
    router.push('/');
  }

  function handleSearchSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const query = searchQuery.trim();
    setIsSearchOpen(false);

    if (!query) {
      router.push('/products');
      return;
    }

    router.push(`/products?q=${encodeURIComponent(query)}`);
  }

  function openAddressPage() {
    if (!user) {
      router.push('/login?next=/account/addresses');
      return;
    }

    router.push('/account/addresses');
  }

  // Animated search placeholder
  useEffect(() => {
    const interval = setInterval(() => {
      setSearchPlaceholderIndex((prev) => (prev + 1) % SEARCH_PLACEHOLDERS.length);
    }, 2500);
    return () => clearInterval(interval);
  }, []);

  // Scroll detection for sticky header
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Keep cart badge and value in sync with server/session updates
  useEffect(() => {
    let cancelled = false;

    const loadCartSummary = async () => {
      try {
        const response = await fetch('/api/cart', { cache: 'no-store' });
        if (!response.ok || cancelled) return;

        const data = await response.json();
        if (cancelled) return;

        setCartItemsCount(typeof data.totalItems === 'number' ? data.totalItems : 0);
        setCartTotalPrice(typeof data.totalPrice === 'number' ? data.totalPrice : 0);
      } catch {
        if (cancelled) return;
        setCartItemsCount(0);
        setCartTotalPrice(0);
      }
    };

    void loadCartSummary();

    const handleCartUpdated = (event: Event) => {
      const customEvent = event as CustomEvent<{ totalItems?: number; totalPrice?: number }>;
      if (typeof customEvent.detail?.totalItems === 'number') {
        setCartItemsCount(customEvent.detail.totalItems);
      }
      if (typeof customEvent.detail?.totalPrice === 'number') {
        setCartTotalPrice(customEvent.detail.totalPrice);
      }
    };

    window.addEventListener('cart-updated', handleCartUpdated as EventListener);

    return () => {
      cancelled = true;
      window.removeEventListener('cart-updated', handleCartUpdated as EventListener);
    };
  }, [user?.id]);

  // Fetch delivery address summary for logged-in users
  useEffect(() => {
    let cancelled = false;

    const loadDefaultAddress = async () => {
      if (!userId) {
        setDeliveryAddressLabel('');
        return;
      }

      try {
        const response = await fetch('/api/addresses', { cache: 'no-store' });
        if (!response.ok || cancelled) {
          setDeliveryAddressLabel('');
          return;
        }

        const data = await response.json();
        if (cancelled) return;

        const addresses = Array.isArray(data.addresses) ? data.addresses : [];
        const defaultAddress = addresses.find((address: { isDefault?: boolean }) => address.isDefault) || addresses[0];

        if (!defaultAddress) {
          setDeliveryAddressLabel('');
          return;
        }

        const label = [defaultAddress.street, defaultAddress.suburb, defaultAddress.city]
          .filter(Boolean)
          .join(', ');
        setDeliveryAddressLabel(label);
      } catch {
        if (!cancelled) {
          setDeliveryAddressLabel('');
        }
      }
    };

    void loadDefaultAddress();

    return () => {
      cancelled = true;
    };
  }, [userId]);

  // Live search suggestions
  useEffect(() => {
    const query = searchQuery.trim();

    if (!query) {
      setSuggestions([]);
      setIsSearchLoading(false);
      return;
    }

    const timeout = window.setTimeout(async () => {
      setIsSearchLoading(true);
      try {
        const response = await fetch(`/api/products?q=${encodeURIComponent(query)}&limit=6`, {
          cache: 'no-store',
        });
        if (!response.ok) {
          setSuggestions([]);
          return;
        }

        const data = await response.json();
        setSuggestions(Array.isArray(data.products) ? data.products : []);
        setIsSearchOpen(true);
      } catch {
        setSuggestions([]);
      } finally {
        setIsSearchLoading(false);
      }
    }, 220);

    return () => {
      window.clearTimeout(timeout);
    };
  }, [searchQuery]);

  // Close mobile menu and account dropdown on escape / outside click
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsMobileMenuOpen(false);
        setIsCategoriesOpen(false);
        setIsAccountOpen(false);
      }
    };
    const handleOutside = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node)) {
        setIsAccountOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    document.addEventListener('mousedown', handleOutside);
    return () => {
      window.removeEventListener('keydown', handleEscape);
      document.removeEventListener('mousedown', handleOutside);
    };
  }, []);

  return (
    <header className={cn(
      'sticky top-0 z-50 bg-white transition-shadow duration-200',
      isScrolled && 'shadow-md'
    )}>
      {/* Top Bar */}
      <div className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between h-22 md:h-26 gap-3 md:gap-5">
            {/* Logo */}
            <Link href="/" className="flex items-center shrink-0">
              <Image
                src="/store-logo.png"
                alt="Trilok - Everything you need under one roof"
                width={260}
                height={180}
                className="h-18 md:h-22 w-auto object-contain"
                priority
                unoptimized
              />
            </Link>

            {/* Search Bar */}
            <div ref={searchRef} className="flex-1 max-w-3xl relative">
              <form className="relative" onSubmit={handleSearchSubmit}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onFocus={() => {
                    if (searchQuery.trim()) {
                      setIsSearchOpen(true);
                    }
                  }}
                  className="w-full h-11 pl-4 pr-12 bg-gray-100 border border-gray-200 rounded-full
                           focus:outline-none focus:ring-2 focus:ring-[#006400] focus:border-transparent
                           text-sm transition-all"
                  aria-label="Search products"
                />
                {/* Animated Placeholder */}
                {!searchQuery && (
                  <div className="absolute left-4 top-1/2 -translate-y-1/2 overflow-hidden h-5 pointer-events-none">
                    <div
                      className="transition-transform duration-500 ease-in-out"
                      style={{ transform: `translateY(-${searchPlaceholderIndex * 20}px)` }}
                    >
                      {SEARCH_PLACEHOLDERS.map((text, i) => (
                        <div key={i} className="h-5 text-gray-400 text-sm leading-5">
                          {text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <button
                  type="submit"
                  className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 flex items-center justify-center bg-[#006400] rounded-full hover:bg-[#004d00] transition-colors"
                  aria-label="Search"
                >
                  <Search className="w-4 h-4 text-white" />
                </button>
              </form>

              {isSearchOpen && searchQuery.trim() && (
                <div className="absolute top-full mt-2 w-full bg-white border border-gray-200 rounded-xl shadow-lg z-50 overflow-hidden">
                  {isSearchLoading ? (
                    <div className="px-4 py-3 text-sm text-gray-500">Searching products...</div>
                  ) : suggestions.length === 0 ? (
                    <div className="px-4 py-3 text-sm text-gray-500">No matching products found.</div>
                  ) : (
                    <>
                      <ul className="max-h-80 overflow-y-auto">
                        {suggestions.map((product) => (
                          <li key={product.id}>
                            <Link
                              href={`/products?q=${encodeURIComponent(product.name)}`}
                              onClick={() => {
                                setSearchQuery(product.name);
                                setIsSearchOpen(false);
                              }}
                              className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors"
                            >
                              <Image
                                src={product.image}
                                alt={product.name}
                                width={36}
                                height={36}
                                className="w-9 h-9 rounded-md object-cover border border-gray-100 shrink-0"
                                unoptimized
                              />
                              <p className="text-sm font-medium text-gray-800 truncate">{product.name}</p>
                            </Link>
                          </li>
                        ))}
                      </ul>
                      <Link
                        href={`/products?q=${encodeURIComponent(searchQuery.trim())}`}
                        onClick={() => setIsSearchOpen(false)}
                        className="block px-4 py-2.5 text-sm font-medium text-[#006400] border-t border-gray-100 hover:bg-green-50 transition-colors"
                      >
                        View all results for &quot;{searchQuery.trim()}&quot;
                      </Link>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right Side Actions */}
            <div className="flex items-center gap-3 md:gap-4">
              {/* Account */}
              {authLoading ? (
                <div className="hidden md:flex flex-col items-center px-3 py-1 gap-1">
                  <div className="w-5 h-5 rounded-full bg-gray-200 animate-pulse" />
                  <div className="w-16 h-2 rounded bg-gray-200 animate-pulse" />
                </div>
              ) : user ? (
                <div ref={accountRef} className="relative hidden md:block">
                  <button
                    onClick={() => setIsAccountOpen((o) => !o)}
                    className="flex flex-col items-center px-3 py-1 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <User className="w-5 h-5 text-gray-600" />
                    <span className="text-xs text-gray-600 whitespace-nowrap">Hi, {user.name.split(' ')[0]}</span>
                    <span className="text-xs font-medium">My Account</span>
                  </button>
                  {isAccountOpen && (
                    <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-1">
                      <Link
                        href="/account"
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                        onClick={() => setIsAccountOpen(false)}
                      >
                        <User className="w-4 h-4 text-gray-500" />
                        My Account
                      </Link>
                      <Link
                        href="/account/orders"
                        className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                        onClick={() => setIsAccountOpen(false)}
                      >
                        <ShoppingCart className="w-4 h-4 text-gray-500" />
                        My Orders
                      </Link>
                      {user.role === 'ADMIN' && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                          onClick={() => setIsAccountOpen(false)}
                        >
                          <Settings className="w-4 h-4 text-gray-500" />
                          Admin Dashboard
                        </Link>
                      )}
                      <hr className="my-1 border-gray-100" />
                      <button
                        onClick={handleLogout}
                        className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign out
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="hidden md:flex items-center gap-1">
                  <Link
                    href="/login"
                    className="flex flex-col items-center px-3 py-1 hover:bg-gray-50 rounded-md transition-colors"
                  >
                    <User className="w-5 h-5 text-gray-600" />
                    <span className="text-xs text-gray-600 whitespace-nowrap">Log in</span>
                    <span className="text-xs font-medium">My Account</span>
                  </Link>
                </div>
              )}

              {/* Cart */}
              <Link
                href="/cart"
                  className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 rounded-md transition-colors"
              >
                <div className="relative">
                  <ShoppingCart className="w-6 h-6 text-gray-700" />
                  <span className="absolute -top-1 -right-1 w-4 h-4 bg-[#006400] text-white text-xs rounded-full flex items-center justify-center">
                    {cartItemsCount > 99 ? '99+' : cartItemsCount}
                  </span>
                </div>
                <span className="font-semibold hidden sm:block">${cartTotalPrice.toFixed(2)}</span>
              </Link>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 hover:bg-gray-50 rounded-md transition-colors"
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Secondary Navigation */}
      <nav className="hidden lg:block bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {/* Browse Products with Mega Menu */}
              <div className="relative">
                <button
                  onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                  className="flex items-center gap-2 px-5 py-3 text-sm font-medium hover:bg-gray-50 transition-colors"
                >
                  <Menu className="w-4 h-4" />
                  <span>Browse products</span>
                  <ChevronDown className={cn(
                    'w-4 h-4 transition-transform duration-200',
                    isCategoriesOpen && 'rotate-180'
                  )} />
                </button>

                {/* Categories Dropdown */}
                {isCategoriesOpen && (
                  <>
                    <div 
                      className="fixed inset-0 z-40" 
                      onClick={() => setIsCategoriesOpen(false)}
                    />
                    <div className="absolute top-full left-0 w-64 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-2 animate-slideDown">
                      {CATEGORIES.map((category) => (
                        <Link
                          key={category.id}
                          href={category.href}
                          className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                          onClick={() => setIsCategoriesOpen(false)}
                        >
                          {category.name}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Other Nav Items */}
              {MAIN_NAV_ITEMS.slice(1).map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-1 px-5 py-3 text-sm hover:bg-gray-50 transition-colors"
                >
                  <span>{item.label}</span>
                  {item.hasDropdown && <ChevronDown className="w-3 h-3" />}
                </Link>
              ))}
            </div>

            {/* Right Side */}
            <div className="flex items-center gap-6">
              <Link
                href="/stores"
                className="flex items-center gap-1 px-3 py-2 text-sm hover:text-[#006400] transition-colors"
              >
                <MapPin className="w-4 h-4" />
                Stores
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Delivery Bar */}
      <div className="hidden lg:block bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4">
          <div className="flex items-center justify-between py-2 text-sm">
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-gray-500" />
                <span className="text-gray-600">Delivery to:</span>
                <button onClick={openAddressPage} className="text-[#006400] hover:underline font-medium">
                  {deliveryAddressLabel || 'Set your Delivery address'}
                </button>
                <button onClick={openAddressPage} className="ml-2 text-[#006400] hover:underline">
                  Choose
                </button>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">Select a time:</span>
              <button className="text-[#006400] hover:underline font-medium">
                View available times
              </button>
              <button className="ml-2 text-[#006400] hover:underline">
                Choose
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-22 md:top-26 z-40 bg-white overflow-y-auto animate-slideDown">
          <div className="p-4 space-y-4">
            {/* Mobile Categories */}
            <div className="border-b border-gray-200 pb-4">
              <h3 className="font-semibold mb-3">Categories</h3>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((category) => (
                  <Link
                    key={category.id}
                    href={category.href}
                    className="p-2 text-sm hover:bg-gray-50 rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    {category.name}
                  </Link>
                ))}
              </div>
            </div>

            {/* Mobile Nav Items */}
            <div className="space-y-2">
              {MAIN_NAV_ITEMS.map((item) => (
                <Link
                  key={item.label}
                  href={item.href}
                  className="block p-3 text-sm hover:bg-gray-50 rounded-md transition-colors"
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Mobile Actions */}
            <div className="pt-4 border-t border-gray-200 space-y-3">
              {user ? (
                <>
                  <Link
                    href="/account"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    <span>Hi, {user.name.split(' ')[0]} — My Account</span>
                  </Link>
                  <Link
                    href="/account/orders"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <ShoppingCart className="w-5 h-5" />
                    <span>My Orders</span>
                  </Link>
                  {user.role === 'ADMIN' && (
                    <Link
                      href="/admin"
                      className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                      onClick={() => setIsMobileMenuOpen(false)}
                    >
                      <Settings className="w-5 h-5" />
                      <span>Admin Dashboard</span>
                    </Link>
                  )}
                  <button
                    onClick={() => { handleLogout(); setIsMobileMenuOpen(false); }}
                    className="flex items-center gap-3 p-3 text-red-600 hover:bg-red-50 rounded-md transition-colors w-full text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    <span>Sign out</span>
                  </button>
                </>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    <span>Sign in</span>
                  </Link>
                  <Link
                    href="/register"
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                    onClick={() => setIsMobileMenuOpen(false)}
                  >
                    <User className="w-5 h-5" />
                    <span>Create account</span>
                  </Link>
                </>
              )}
              <Link
                href="/lists"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <List className="w-5 h-5" />
                <span>Lists &amp; Buy again</span>
              </Link>
              <Link
                href="/stores"
                className="flex items-center gap-3 p-3 hover:bg-gray-50 rounded-md transition-colors"
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <MapPin className="w-5 h-5" />
                <span>Find a store</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
