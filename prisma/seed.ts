import { PrismaClient, Category, UserRole } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcryptjs';
import 'dotenv/config';

function normalizeConnectionString(connectionString: string) {
  const hasSslMode = /([?&])sslmode=([^&]+)/i.test(connectionString);

  if (!hasSslMode) {
    return connectionString;
  }

  return connectionString.replace(
    /([?&])sslmode=(prefer|require|verify-ca)(?=&|$)/gi,
    '$1sslmode=verify-full',
  );
}

const rawConnectionString = process.env.DATABASE_URL;

if (!rawConnectionString) {
  throw new Error('DATABASE_URL environment variable is not set');
}

const connectionString = normalizeConnectionString(rawConnectionString);

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Seeding database...');

  // ==================== CATEGORIES ====================
  console.log('📁 Creating categories...');
  
  const categories: Category[] = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'fruits-vegetables' },
      update: {},
      create: { name: 'Fruits & Vegetables', slug: 'fruits-vegetables', icon: '🥬', sortOrder: 1 },
    }),
    prisma.category.upsert({
      where: { slug: 'dairy-eggs' },
      update: {},
      create: { name: 'Dairy & Eggs', slug: 'dairy-eggs', icon: '🥛', sortOrder: 2 },
    }),
    prisma.category.upsert({
      where: { slug: 'meat-seafood' },
      update: {},
      create: { name: 'Meat & Seafood', slug: 'meat-seafood', icon: '🥩', sortOrder: 3 },
    }),
    prisma.category.upsert({
      where: { slug: 'bakery' },
      update: {},
      create: { name: 'Bakery', slug: 'bakery', icon: '🍞', sortOrder: 4 },
    }),
    prisma.category.upsert({
      where: { slug: 'pantry' },
      update: {},
      create: { name: 'Pantry', slug: 'pantry', icon: '🫙', sortOrder: 5 },
    }),
    prisma.category.upsert({
      where: { slug: 'frozen' },
      update: {},
      create: { name: 'Frozen', slug: 'frozen', icon: '🧊', sortOrder: 6 },
    }),
    prisma.category.upsert({
      where: { slug: 'drinks' },
      update: {},
      create: { name: 'Drinks', slug: 'drinks', icon: '🥤', sortOrder: 7 },
    }),
    prisma.category.upsert({
      where: { slug: 'snacks' },
      update: {},
      create: { name: 'Snacks & Confectionery', slug: 'snacks', icon: '🍪', sortOrder: 8 },
    }),
    prisma.category.upsert({
      where: { slug: 'health-beauty' },
      update: {},
      create: { name: 'Health & Beauty', slug: 'health-beauty', icon: '💄', sortOrder: 9 },
    }),
    prisma.category.upsert({
      where: { slug: 'household' },
      update: {},
      create: { name: 'Household', slug: 'household', icon: '🧹', sortOrder: 10 },
    }),
    prisma.category.upsert({
      where: { slug: 'baby' },
      update: {},
      create: { name: 'Baby', slug: 'baby', icon: '👶', sortOrder: 11 },
    }),
    prisma.category.upsert({
      where: { slug: 'pet' },
      update: {},
      create: { name: 'Pet', slug: 'pet', icon: '🐾', sortOrder: 12 },
    }),
  ]);

  const categoryMap: Record<string, string> = Object.fromEntries(categories.map((c: Category) => [c.slug, c.id]));

  // ==================== PRODUCTS ====================
  console.log('🛒 Creating products...');

  const products = [
    // Fruits & Vegetables
    { name: 'Organic Bananas', slug: 'organic-bananas', price: 3.99, unit: 'bunch', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/bananas.jpg' },
    { name: 'Red Apples', slug: 'red-apples', price: 4.99, originalPrice: 6.99, unit: 'kg', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/apples.jpg', isOnSale: true, discount: 'Save $2', badgeText: 'Special', badgeType: 'specials' },
    { name: 'Fresh Spinach', slug: 'fresh-spinach', price: 2.99, unit: 'bunch', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/spinach.jpg' },
    { name: 'Seedless Grapes', slug: 'seedless-grapes', price: 5.99, originalPrice: 9.99, unit: 'kg', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/grapes.jpg', isOnSale: true, badgeText: 'Half Price', badgeType: 'half-price' },
    { name: 'Avocados', slug: 'avocados', price: 2.50, unit: 'each', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/avocado.jpg' },
    { name: 'Fresh Tomatoes', slug: 'fresh-tomatoes', price: 4.49, unit: 'kg', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/tomatoes.jpg' },
    { name: 'Baby Carrots', slug: 'baby-carrots', price: 3.49, unit: 'pack', categoryId: categoryMap['fruits-vegetables'], image: '/images/products/carrots.jpg', badgeText: 'New', badgeType: 'new' },
    
    // Dairy & Eggs
    { name: 'Full Cream Milk 2L', slug: 'full-cream-milk-2l', price: 3.50, unit: 'each', categoryId: categoryMap['dairy-eggs'], image: '/images/products/milk.jpg' },
    { name: 'Free Range Eggs 12pk', slug: 'free-range-eggs-12pk', price: 6.99, unit: 'pack', categoryId: categoryMap['dairy-eggs'], image: '/images/products/eggs.jpg' },
    { name: 'Greek Yogurt', slug: 'greek-yogurt', price: 4.99, unit: 'tub', categoryId: categoryMap['dairy-eggs'], image: '/images/products/yogurt.jpg' },
    { name: 'Cheddar Cheese Block', slug: 'cheddar-cheese-block', price: 7.99, originalPrice: 10.99, unit: 'each', categoryId: categoryMap['dairy-eggs'], image: '/images/products/cheese.jpg', isOnSale: true, discount: '27% OFF', badgeText: 'Special', badgeType: 'specials' },
    { name: 'Butter 500g', slug: 'butter-500g', price: 5.49, unit: 'each', categoryId: categoryMap['dairy-eggs'], image: '/images/products/butter.jpg' },
    
    // Meat & Seafood
    { name: 'Chicken Breast 1kg', slug: 'chicken-breast-1kg', price: 12.99, unit: 'kg', categoryId: categoryMap['meat-seafood'], image: '/images/products/chicken.jpg' },
    { name: 'Beef Mince 500g', slug: 'beef-mince-500g', price: 8.99, originalPrice: 11.99, unit: 'pack', categoryId: categoryMap['meat-seafood'], image: '/images/products/beef-mince.jpg', isOnSale: true, badgeText: 'Special', badgeType: 'specials' },
    { name: 'Atlantic Salmon', slug: 'atlantic-salmon', price: 14.99, unit: 'kg', categoryId: categoryMap['meat-seafood'], image: '/images/products/salmon.jpg' },
    { name: 'Lamb Chops', slug: 'lamb-chops', price: 18.99, unit: 'kg', categoryId: categoryMap['meat-seafood'], image: '/images/products/lamb.jpg' },
    
    // Bakery
    { name: 'Sourdough Bread', slug: 'sourdough-bread', price: 5.99, unit: 'loaf', categoryId: categoryMap['bakery'], image: '/images/products/sourdough.jpg' },
    { name: 'Croissants 4pk', slug: 'croissants-4pk', price: 4.99, unit: 'pack', categoryId: categoryMap['bakery'], image: '/images/products/croissants.jpg', badgeText: 'New', badgeType: 'new' },
    { name: 'Whole Wheat Bread', slug: 'whole-wheat-bread', price: 3.99, unit: 'loaf', categoryId: categoryMap['bakery'], image: '/images/products/whole-wheat.jpg' },
    
    // Pantry
    { name: 'Basmati Rice 5kg', slug: 'basmati-rice-5kg', price: 12.99, unit: 'bag', categoryId: categoryMap['pantry'], image: '/images/products/rice.jpg' },
    { name: 'Olive Oil 1L', slug: 'olive-oil-1l', price: 9.99, unit: 'bottle', categoryId: categoryMap['pantry'], image: '/images/products/olive-oil.jpg' },
    { name: 'Toor Dal 1kg', slug: 'toor-dal-1kg', price: 5.99, unit: 'pack', categoryId: categoryMap['pantry'], image: '/images/products/dal.jpg' },
    { name: 'Pasta 500g', slug: 'pasta-500g', price: 2.49, unit: 'pack', categoryId: categoryMap['pantry'], image: '/images/products/pasta.jpg' },
    
    // Frozen
    { name: 'Frozen Peas 1kg', slug: 'frozen-peas-1kg', price: 3.99, unit: 'bag', categoryId: categoryMap['frozen'], image: '/images/products/frozen-peas.jpg' },
    { name: 'Ice Cream 1L', slug: 'ice-cream-1l', price: 6.99, originalPrice: 9.99, unit: 'tub', categoryId: categoryMap['frozen'], image: '/images/products/ice-cream.jpg', isOnSale: true, badgeText: 'Half Price', badgeType: 'half-price' },
    { name: 'Frozen Pizza', slug: 'frozen-pizza', price: 7.99, unit: 'each', categoryId: categoryMap['frozen'], image: '/images/products/pizza.jpg' },
    
    // Drinks
    { name: 'Orange Juice 2L', slug: 'orange-juice-2l', price: 4.99, unit: 'bottle', categoryId: categoryMap['drinks'], image: '/images/products/orange-juice.jpg' },
    { name: 'Sparkling Water 12pk', slug: 'sparkling-water-12pk', price: 8.99, unit: 'pack', categoryId: categoryMap['drinks'], image: '/images/products/sparkling-water.jpg' },
    { name: 'Coffee Beans 1kg', slug: 'coffee-beans-1kg', price: 19.99, unit: 'bag', categoryId: categoryMap['drinks'], image: '/images/products/coffee.jpg' },
    
    // Snacks
    { name: 'Potato Chips 175g', slug: 'potato-chips-175g', price: 3.99, originalPrice: 5.99, unit: 'pack', categoryId: categoryMap['snacks'], image: '/images/products/chips.jpg', isOnSale: true, discount: '33% OFF', badgeText: 'Special', badgeType: 'specials' },
    { name: 'Dark Chocolate 200g', slug: 'dark-chocolate-200g', price: 4.49, unit: 'block', categoryId: categoryMap['snacks'], image: '/images/products/chocolate.jpg' },
    { name: 'Mixed Nuts 500g', slug: 'mixed-nuts-500g', price: 9.99, unit: 'pack', categoryId: categoryMap['snacks'], image: '/images/products/nuts.jpg' },
    
    // Health & Beauty
    { name: 'Shampoo 500ml', slug: 'shampoo-500ml', price: 8.99, unit: 'bottle', categoryId: categoryMap['health-beauty'], image: '/images/products/shampoo.jpg' },
    { name: 'Toothpaste 150g', slug: 'toothpaste-150g', price: 4.99, unit: 'tube', categoryId: categoryMap['health-beauty'], image: '/images/products/toothpaste.jpg' },
    { name: 'Multivitamins 60pk', slug: 'multivitamins-60pk', price: 15.99, originalPrice: 24.99, unit: 'bottle', categoryId: categoryMap['health-beauty'], image: '/images/products/vitamins.jpg', isOnSale: true, badgeText: 'Half Price', badgeType: 'half-price' },
    
    // Household
    { name: 'Laundry Detergent 2L', slug: 'laundry-detergent-2l', price: 11.99, unit: 'bottle', categoryId: categoryMap['household'], image: '/images/products/detergent.jpg' },
    { name: 'Paper Towels 6pk', slug: 'paper-towels-6pk', price: 6.99, unit: 'pack', categoryId: categoryMap['household'], image: '/images/products/paper-towels.jpg' },
    { name: 'Dish Soap 1L', slug: 'dish-soap-1l', price: 3.99, unit: 'bottle', categoryId: categoryMap['household'], image: '/images/products/dish-soap.jpg' },
    
    // Baby
    { name: 'Baby Formula 900g', slug: 'baby-formula-900g', price: 29.99, unit: 'tin', categoryId: categoryMap['baby'], image: '/images/products/formula.jpg' },
    { name: 'Diapers Size 3 50pk', slug: 'diapers-size-3-50pk', price: 24.99, unit: 'pack', categoryId: categoryMap['baby'], image: '/images/products/diapers.jpg' },
    { name: 'Baby Wipes 80pk', slug: 'baby-wipes-80pk', price: 4.99, unit: 'pack', categoryId: categoryMap['baby'], image: '/images/products/wipes.jpg' },
    
    // Pet
    { name: 'Dog Food 10kg', slug: 'dog-food-10kg', price: 39.99, unit: 'bag', categoryId: categoryMap['pet'], image: '/images/products/dog-food.jpg' },
    { name: 'Cat Food 3kg', slug: 'cat-food-3kg', price: 19.99, unit: 'bag', categoryId: categoryMap['pet'], image: '/images/products/cat-food.jpg' },
    { name: 'Pet Treats', slug: 'pet-treats', price: 6.99, unit: 'pack', categoryId: categoryMap['pet'], image: '/images/products/pet-treats.jpg' },
  ];

  for (const product of products) {
    await prisma.product.upsert({
      where: { slug: product.slug },
      update: {},
      create: {
        ...product,
        stockQuantity: Math.floor(Math.random() * 100) + 10,
      },
    });
  }

  // ==================== BANNERS ====================
  console.log('🎨 Creating banners...');

  // Clear existing banners
  await prisma.bannerBadge.deleteMany();
  await prisma.banner.deleteMany();

  const banner1 = await prisma.banner.create({
    data: {
      title: 'Enjoy $0 delivery fee on your online shop of $150+',
      ctaText: 'Shop now',
      ctaHref: '/products',
      image: '/images/hero/delivery.jpg',
      backgroundColor: '#c8f7c5',
      promoCode: 'FREE',
      disclaimer: '*T&Cs and exclusions apply. Service fees may apply.',
      sortOrder: 1,
      badges: {
        create: [
          { text: '$0 Delivery Fee', backgroundColor: '#ffd700' },
          { text: '3x Points Boost', backgroundColor: '#ff6b00' },
        ],
      },
    },
  });

  const banner2 = await prisma.banner.create({
    data: {
      title: 'Fresh Festival Specials - Up to 50% Off',
      subtitle: 'Stock up for the festivities',
      ctaText: 'Explore deals',
      ctaHref: '/specials',
      image: '/images/hero/festival.jpg',
      backgroundColor: '#fff3cd',
      sortOrder: 2,
    },
  });

  const banner3 = await prisma.banner.create({
    data: {
      title: 'Farm Fresh Produce Daily',
      subtitle: 'Quality you can trust',
      ctaText: 'Shop fresh',
      ctaHref: '/products/fruits-vegetables',
      image: '/images/hero/fresh.jpg',
      backgroundColor: '#d4edda',
      sortOrder: 3,
    },
  });

  // ==================== DEALS ====================
  console.log('💰 Creating deals...');

  // Clear existing deals
  await prisma.dealTag.deleteMany();
  await prisma.deal.deleteMany();

  await prisma.deal.create({
    data: {
      title: 'Fresh Specials',
      description: "Shop this week's fresh specials",
      image: '/images/deals/grapes.jpg',
      ctaText: 'Shop now',
      ctaHref: '/specials/fresh',
      priceType: 'single',
      price: 0.99,
      unit: 'kg',
      sortOrder: 1,
      tags: {
        create: [
          { text: 'Fresh Specials', backgroundColor: '#006400', textColor: '#ffffff' },
          { text: 'Fruit & Veg', backgroundColor: '#c8f7c5', textColor: '#333333' },
        ],
      },
    },
  });

  await prisma.deal.create({
    data: {
      title: 'Dinner Deals',
      description: 'Mix and save on dinner essentials',
      image: '/images/deals/dinner.jpg',
      ctaText: 'Shop now',
      ctaHref: '/specials/dinner',
      priceType: 'multi-buy',
      price: 2.99,
      quantity: 2,
      sortOrder: 2,
      tags: {
        create: [
          { text: 'Specials', backgroundColor: '#006400', textColor: '#ffffff' },
          { text: 'Dinner', backgroundColor: '#fff3cd', textColor: '#333333' },
        ],
      },
    },
  });

  await prisma.deal.create({
    data: {
      title: 'Snacks & Confectionery',
      description: 'Time to stock up the snack cupboard',
      image: '/images/deals/snacks.jpg',
      ctaText: 'Shop now',
      ctaHref: '/specials/snacks',
      priceType: 'percentage',
      percentage: 50,
      sortOrder: 3,
      tags: {
        create: [
          { text: 'Specials', backgroundColor: '#006400', textColor: '#ffffff' },
          { text: 'Snacks & Confectionery', backgroundColor: '#fce4ec', textColor: '#333333' },
        ],
      },
    },
  });

  await prisma.deal.create({
    data: {
      title: 'Beauty Deals',
      description: 'Plus $20 off when you spend $200 or more',
      image: '/images/deals/beauty.jpg',
      ctaText: 'Shop now',
      ctaHref: '/specials/beauty',
      priceType: 'single',
      price: 200,
      sortOrder: 4,
      tags: {
        create: [
          { text: 'Everyday Market', backgroundColor: '#ffd700', textColor: '#333333' },
          { text: 'Beauty', backgroundColor: '#fce4ec', textColor: '#333333' },
        ],
      },
    },
  });

  await prisma.deal.create({
    data: {
      title: 'Health & Wellness',
      description: 'Shop half price vitamins, health & wellness offers',
      image: '/images/deals/health.jpg',
      ctaText: 'Shop now',
      ctaHref: '/specials/health',
      sortOrder: 5,
      tags: {
        create: [
          { text: '½ Price', backgroundColor: '#006400', textColor: '#ffffff' },
          { text: 'Health & Wellness', backgroundColor: '#e8f5e9', textColor: '#333333' },
        ],
      },
    },
  });

  // ==================== QUICK LINKS ====================
  console.log('🔗 Creating quick links...');

  await prisma.quickLink.deleteMany();

  await prisma.quickLink.createMany({
    data: [
      { title: 'Catalogue', href: '/catalogue', icon: 'Newspaper', badge: 'New', sortOrder: 1 },
      { title: 'All Specials & Offers', href: '/specials', icon: 'Tag', sortOrder: 2 },
      { title: 'Ways to Shop', href: '/ways-to-shop', icon: 'ShoppingBag', sortOrder: 3 },
      { title: 'Health +Pharmacy', href: '/pharmacy', icon: 'Plus', sortOrder: 4 },
      { title: 'Plan with Lists', href: '/lists', icon: 'ClipboardList', sortOrder: 5 },
      { title: 'Trilok Home', href: '/home-essentials', icon: 'Home', sortOrder: 6 },
    ],
  });

  // ==================== PROMO CODES ====================
  console.log('🎟️ Creating promo codes...');

  await prisma.promoCode.deleteMany();

  await prisma.promoCode.createMany({
    data: [
      {
        code: 'FREE',
        description: 'Free delivery on orders $150+',
        discountType: 'free_delivery',
        minOrderValue: 150,
      },
      {
        code: 'WELCOME10',
        description: '10% off your first order',
        discountType: 'percentage',
        discountValue: 10,
        minOrderValue: 50,
      },
      {
        code: 'SAVE20',
        description: '$20 off orders over $100',
        discountType: 'fixed',
        discountValue: 20,
        minOrderValue: 100,
      },
    ],
  });

  // ==================== STORES ====================
  console.log('🏪 Creating stores...');

  await prisma.store.deleteMany();

  await prisma.store.createMany({
    data: [
      {
        name: 'Trilok Sydney CBD',
        address: '123 George Street',
        city: 'Sydney',
        state: 'NSW',
        postalCode: '2000',
        phone: '02 9000 0001',
        latitude: -33.8688,
        longitude: 151.2093,
        openingHours: {
          mon: '7:00-22:00',
          tue: '7:00-22:00',
          wed: '7:00-22:00',
          thu: '7:00-22:00',
          fri: '7:00-23:00',
          sat: '8:00-22:00',
          sun: '9:00-21:00',
        },
      },
      {
        name: 'Trilok Parramatta',
        address: '456 Church Street',
        city: 'Parramatta',
        state: 'NSW',
        postalCode: '2150',
        phone: '02 9000 0002',
        latitude: -33.8151,
        longitude: 151.0011,
        openingHours: {
          mon: '7:00-21:00',
          tue: '7:00-21:00',
          wed: '7:00-21:00',
          thu: '7:00-21:00',
          fri: '7:00-22:00',
          sat: '8:00-21:00',
          sun: '9:00-20:00',
        },
      },
      {
        name: 'Trilok Melbourne Central',
        address: '789 Bourke Street',
        city: 'Melbourne',
        state: 'VIC',
        postalCode: '3000',
        phone: '03 9000 0003',
        latitude: -37.8136,
        longitude: 144.9631,
        openingHours: {
          mon: '7:00-22:00',
          tue: '7:00-22:00',
          wed: '7:00-22:00',
          thu: '7:00-22:00',
          fri: '7:00-23:00',
          sat: '8:00-22:00',
          sun: '9:00-21:00',
        },
      },
    ],
  });

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || 'Admin User';

  if (adminEmail && adminPassword) {
    const passwordHash = await bcrypt.hash(adminPassword, 12);

    await prisma.user.upsert({
      where: { email: adminEmail },
      update: {
        name: adminName,
        passwordHash,
        role: UserRole.ADMIN,
      },
      create: {
        email: adminEmail,
        name: adminName,
        passwordHash,
        role: UserRole.ADMIN,
      },
    });

    console.log(`👤 Admin user ensured for ${adminEmail}`);
  } else {
    console.log('ℹ️ Skipping admin creation (set ADMIN_EMAIL and ADMIN_PASSWORD to enable)');
  }

  console.log('✅ Seeding completed!');
}

main()
  .catch((e) => {
    console.error('❌ Seeding failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
