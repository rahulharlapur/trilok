# Trilok Backend Specification

## Overview

This document outlines the backend requirements to support the Trilok grocery e-commerce frontend.

---

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name          VARCHAR(255) NOT NULL,
  phone         VARCHAR(20),
  created_at    TIMESTAMP DEFAULT NOW(),
  updated_at    TIMESTAMP DEFAULT NOW()
);
```

### Products Table
```sql
CREATE TABLE products (
  id             UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name           VARCHAR(255) NOT NULL,
  slug           VARCHAR(255) UNIQUE NOT NULL,
  description    TEXT,
  price          DECIMAL(10,2) NOT NULL,
  original_price DECIMAL(10,2),          -- For showing strikethrough price
  image          VARCHAR(500) NOT NULL,
  category_id    UUID REFERENCES categories(id),
  unit           VARCHAR(50) NOT NULL,   -- e.g., "kg", "each", "pack", "L"
  stock_quantity INTEGER DEFAULT 0,
  is_on_sale     BOOLEAN DEFAULT FALSE,
  discount       VARCHAR(50),            -- e.g., "20% OFF", "Save $2"
  badge_text     VARCHAR(100),           -- e.g., "New", "Half Price"
  badge_type     VARCHAR(50),            -- 'specials' | 'new' | 'sale' | 'everyday-market' | 'half-price'
  is_active      BOOLEAN DEFAULT TRUE,
  created_at     TIMESTAMP DEFAULT NOW(),
  updated_at     TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_products_category ON products(category_id);
CREATE INDEX idx_products_is_on_sale ON products(is_on_sale);
CREATE INDEX idx_products_name ON products USING gin(to_tsvector('english', name));
```

### Categories Table
```sql
CREATE TABLE categories (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       VARCHAR(100) NOT NULL,
  slug       VARCHAR(100) UNIQUE NOT NULL,
  icon       VARCHAR(50),               -- Emoji or icon name
  sort_order INTEGER DEFAULT 0,
  is_active  BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Seed data
INSERT INTO categories (name, slug, icon, sort_order) VALUES
  ('Fruits & Vegetables', 'fruits-vegetables', '🥬', 1),
  ('Dairy & Eggs', 'dairy-eggs', '🥛', 2),
  ('Meat & Seafood', 'meat-seafood', '🥩', 3),
  ('Bakery', 'bakery', '🍞', 4),
  ('Pantry', 'pantry', '🫙', 5),
  ('Frozen', 'frozen', '🧊', 6),
  ('Drinks', 'drinks', '🥤', 7),
  ('Snacks & Confectionery', 'snacks', '🍪', 8),
  ('Health & Beauty', 'health-beauty', '💄', 9),
  ('Household', 'household', '🧹', 10),
  ('Baby', 'baby', '👶', 11),
  ('Pet', 'pet', '🐾', 12);
```

### Banners Table (Hero Carousel)
```sql
CREATE TABLE banners (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            VARCHAR(255) NOT NULL,
  subtitle         VARCHAR(255),
  description      TEXT,
  cta_text         VARCHAR(100) NOT NULL,  -- Call to action button text
  cta_href         VARCHAR(255) NOT NULL,
  image            VARCHAR(500) NOT NULL,
  background_color VARCHAR(20) DEFAULT '#ffffff',
  promo_code       VARCHAR(50),
  disclaimer       TEXT,
  sort_order       INTEGER DEFAULT 0,
  is_active        BOOLEAN DEFAULT TRUE,
  start_date       TIMESTAMP,
  end_date         TIMESTAMP,
  created_at       TIMESTAMP DEFAULT NOW()
);

-- Banner badges (many-to-one)
CREATE TABLE banner_badges (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  banner_id        UUID REFERENCES banners(id) ON DELETE CASCADE,
  text             VARCHAR(100) NOT NULL,
  background_color VARCHAR(20) DEFAULT '#ffd700',
  icon             VARCHAR(50)
);
```

### Deals Table (Promotional Cards)
```sql
CREATE TABLE deals (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title            VARCHAR(255) NOT NULL,
  description      TEXT NOT NULL,
  image            VARCHAR(500) NOT NULL,
  cta_text         VARCHAR(100) DEFAULT 'Shop now',
  cta_href         VARCHAR(255) NOT NULL,
  
  -- Price display options
  price_type       VARCHAR(20),   -- 'single' | 'multi-buy' | 'percentage' | NULL
  price            DECIMAL(10,2),
  quantity         INTEGER,       -- For multi-buy (e.g., "2 for $5")
  percentage       INTEGER,       -- For percentage off
  unit             VARCHAR(20),   -- e.g., "kg"
  
  sort_order       INTEGER DEFAULT 0,
  is_active        BOOLEAN DEFAULT TRUE,
  start_date       TIMESTAMP,
  end_date         TIMESTAMP,
  created_at       TIMESTAMP DEFAULT NOW()
);

-- Deal tags (many-to-many)
CREATE TABLE deal_tags (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  deal_id          UUID REFERENCES deals(id) ON DELETE CASCADE,
  text             VARCHAR(100) NOT NULL,
  background_color VARCHAR(20) NOT NULL,
  text_color       VARCHAR(20) DEFAULT '#333333'
);
```

### Cart Tables
```sql
CREATE TABLE carts (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  session_id VARCHAR(255),              -- For guest carts
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  CONSTRAINT cart_owner CHECK (user_id IS NOT NULL OR session_id IS NOT NULL)
);

CREATE TABLE cart_items (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  cart_id    UUID REFERENCES carts(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id),
  quantity   INTEGER NOT NULL DEFAULT 1,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  
  UNIQUE(cart_id, product_id)
);
```

### Shopping Lists (Lists & Buy Again)
```sql
CREATE TABLE shopping_lists (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id    UUID REFERENCES users(id) ON DELETE CASCADE,
  name       VARCHAR(255) NOT NULL,
  is_default BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE shopping_list_items (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  shopping_list_id UUID REFERENCES shopping_lists(id) ON DELETE CASCADE,
  product_id       UUID REFERENCES products(id),
  quantity         INTEGER DEFAULT 1,
  is_checked       BOOLEAN DEFAULT FALSE,
  created_at       TIMESTAMP DEFAULT NOW()
);

-- Track purchase history for "Buy Again" feature
CREATE TABLE purchase_history (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id      UUID REFERENCES users(id) ON DELETE CASCADE,
  product_id   UUID REFERENCES products(id),
  quantity     INTEGER NOT NULL,
  purchased_at TIMESTAMP DEFAULT NOW()
);
```

### Newsletter Subscriptions
```sql
CREATE TABLE newsletter_subscribers (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         VARCHAR(255) UNIQUE NOT NULL,
  is_active     BOOLEAN DEFAULT TRUE,
  subscribed_at TIMESTAMP DEFAULT NOW(),
  unsubscribed_at TIMESTAMP
);
```

### Stores Table
```sql
CREATE TABLE stores (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name          VARCHAR(255) NOT NULL,
  address       TEXT NOT NULL,
  city          VARCHAR(100),
  state         VARCHAR(100),
  postal_code   VARCHAR(20),
  phone         VARCHAR(20),
  latitude      DECIMAL(10,8),
  longitude     DECIMAL(11,8),
  opening_hours JSONB,                   -- {"mon": "8:00-21:00", "tue": ...}
  is_active     BOOLEAN DEFAULT TRUE,
  created_at    TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_stores_location ON stores USING gist (
  ll_to_earth(latitude, longitude)
);
```

### Orders Table (For future order processing)
```sql
CREATE TABLE orders (
  id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id          UUID REFERENCES users(id),
  order_number     VARCHAR(50) UNIQUE NOT NULL,
  status           VARCHAR(50) DEFAULT 'pending',  -- pending, confirmed, processing, shipped, delivered, cancelled
  subtotal         DECIMAL(10,2) NOT NULL,
  delivery_fee     DECIMAL(10,2) DEFAULT 0,
  discount_amount  DECIMAL(10,2) DEFAULT 0,
  total            DECIMAL(10,2) NOT NULL,
  promo_code       VARCHAR(50),
  delivery_address JSONB,
  delivery_notes   TEXT,
  created_at       TIMESTAMP DEFAULT NOW(),
  updated_at       TIMESTAMP DEFAULT NOW()
);

CREATE TABLE order_items (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id     UUID REFERENCES orders(id) ON DELETE CASCADE,
  product_id   UUID REFERENCES products(id),
  product_name VARCHAR(255) NOT NULL,     -- Snapshot at time of order
  price        DECIMAL(10,2) NOT NULL,    -- Snapshot at time of order
  quantity     INTEGER NOT NULL,
  created_at   TIMESTAMP DEFAULT NOW()
);
```

### Promo Codes Table
```sql
CREATE TABLE promo_codes (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code            VARCHAR(50) UNIQUE NOT NULL,
  description     TEXT,
  discount_type   VARCHAR(20) NOT NULL,    -- 'percentage' | 'fixed' | 'free_delivery'
  discount_value  DECIMAL(10,2),
  min_order_value DECIMAL(10,2),
  max_uses        INTEGER,
  current_uses    INTEGER DEFAULT 0,
  start_date      TIMESTAMP,
  end_date        TIMESTAMP,
  is_active       BOOLEAN DEFAULT TRUE,
  created_at      TIMESTAMP DEFAULT NOW()
);
```

---

## API Endpoints

### Base URL
```
/api/v1
```

### Authentication

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/auth/register` | Register new user | `{name, email, password}` | `{user, token}` |
| POST | `/auth/login` | Login | `{email, password}` | `{user, token}` |
| POST | `/auth/logout` | Logout | - | `{success}` |
| GET | `/auth/me` | Get current user | - | `{user}` |
| PUT | `/auth/profile` | Update profile | `{name, phone}` | `{user}` |
| POST | `/auth/forgot-password` | Request password reset | `{email}` | `{success}` |
| POST | `/auth/reset-password` | Reset password | `{token, password}` | `{success}` |

### Products

| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/products` | List products | `page, limit, category, sort, search, onSale` | `{products[], total, page, limit}` |
| GET | `/products/:id` | Get single product | - | `{product}` |
| GET | `/products/slug/:slug` | Get product by slug | - | `{product}` |
| GET | `/products/search` | Search products | `q, limit` | `{products[], suggestions[]}` |
| GET | `/products/specials` | Get products on sale | `page, limit` | `{products[], total}` |

**Product Response Example:**
```json
{
  "id": "uuid",
  "name": "Organic Apples",
  "slug": "organic-apples",
  "price": 4.99,
  "originalPrice": 6.99,
  "image": "/images/products/apples.jpg",
  "category": {
    "id": "uuid",
    "name": "Fruits & Vegetables",
    "slug": "fruits-vegetables"
  },
  "unit": "kg",
  "badge": {
    "text": "Half Price",
    "type": "half-price"
  },
  "discount": "Save $2",
  "isOnSale": true
}
```

### Categories

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/categories` | Get all categories | `{categories[]}` |
| GET | `/categories/:slug` | Get category with products | `{category, products[]}` |

### Banners & CMS Content

| Method | Endpoint | Description | Response |
|--------|----------|-------------|----------|
| GET | `/banners` | Get active hero banners | `{banners[]}` |
| GET | `/deals` | Get active deals/promotions | `{deals[]}` |
| GET | `/featured` | Get featured items | `{items[]}` |
| GET | `/quick-links` | Get sidebar quick links | `{links[]}` |

**Banner Response Example:**
```json
{
  "id": "uuid",
  "title": "Enjoy $0 delivery fee on your online shop of $150+",
  "subtitle": null,
  "ctaText": "Shop now",
  "ctaHref": "/products",
  "image": "/images/hero/delivery.jpg",
  "backgroundColor": "#c8f7c5",
  "promoCode": "FREE",
  "disclaimer": "*T&Cs and exclusions apply.",
  "badges": [
    { "text": "$0 Delivery Fee", "backgroundColor": "#ffd700" },
    { "text": "3x Points Boost", "backgroundColor": "#ff6b00" }
  ]
}
```

### Cart

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/cart` | Get cart | - | `{cart}` |
| POST | `/cart/items` | Add item | `{productId, quantity}` | `{cart}` |
| PUT | `/cart/items/:productId` | Update quantity | `{quantity}` | `{cart}` |
| DELETE | `/cart/items/:productId` | Remove item | - | `{cart}` |
| DELETE | `/cart` | Clear cart | - | `{cart}` |
| POST | `/cart/apply-promo` | Apply promo code | `{code}` | `{cart, discount}` |

**Cart Response Example:**
```json
{
  "id": "uuid",
  "items": [
    {
      "product": { "id": "uuid", "name": "Apples", "price": 4.99, "image": "..." },
      "quantity": 2
    }
  ],
  "totalItems": 2,
  "subtotal": 9.98,
  "deliveryFee": 0,
  "discount": 0,
  "total": 9.98
}
```

### Shopping Lists

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/lists` | Get user's lists | - | `{lists[]}` |
| POST | `/lists` | Create list | `{name}` | `{list}` |
| GET | `/lists/:id` | Get list with items | - | `{list, items[]}` |
| PUT | `/lists/:id` | Update list name | `{name}` | `{list}` |
| DELETE | `/lists/:id` | Delete list | - | `{success}` |
| POST | `/lists/:id/items` | Add item to list | `{productId, quantity}` | `{list}` |
| DELETE | `/lists/:id/items/:productId` | Remove item | - | `{list}` |
| GET | `/lists/buy-again` | Get purchase history | `page, limit` | `{products[]}` |

### Newsletter

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/newsletter/subscribe` | Subscribe to newsletter | `{email}` | `{success}` |
| POST | `/newsletter/unsubscribe` | Unsubscribe | `{email, token}` | `{success}` |

### Stores

| Method | Endpoint | Description | Query Params | Response |
|--------|----------|-------------|--------------|----------|
| GET | `/stores` | Get all stores | - | `{stores[]}` |
| GET | `/stores/:id` | Get store details | - | `{store}` |
| GET | `/stores/nearby` | Find nearby stores | `lat, lng, radius` | `{stores[]}` |

### Orders (Future)

| Method | Endpoint | Description | Request Body | Response |
|--------|----------|-------------|--------------|----------|
| POST | `/orders` | Create order from cart | `{deliveryAddress, notes}` | `{order}` |
| GET | `/orders` | Get user's orders | `page, limit` | `{orders[]}` |
| GET | `/orders/:id` | Get order details | - | `{order, items[]}` |
| PUT | `/orders/:id/cancel` | Cancel order | - | `{order}` |

---

## Business Logic

### Delivery Fee Calculation
```javascript
function calculateDeliveryFee(subtotal) {
  // Free delivery for orders $150+
  if (subtotal >= 150) {
    return 0;
  }
  // Standard delivery fee
  return 9.99;
}
```

### Promo Code Validation
```javascript
function validatePromoCode(code, cart) {
  const promo = await db.promoCodes.findByCode(code);
  
  if (!promo || !promo.isActive) {
    throw new Error('Invalid promo code');
  }
  
  if (promo.startDate && new Date() < promo.startDate) {
    throw new Error('Promo code not yet active');
  }
  
  if (promo.endDate && new Date() > promo.endDate) {
    throw new Error('Promo code has expired');
  }
  
  if (promo.maxUses && promo.currentUses >= promo.maxUses) {
    throw new Error('Promo code usage limit reached');
  }
  
  if (promo.minOrderValue && cart.subtotal < promo.minOrderValue) {
    throw new Error(`Minimum order of $${promo.minOrderValue} required`);
  }
  
  return promo;
}
```

### Search Implementation
```javascript
// Simple PostgreSQL full-text search
async function searchProducts(query, limit = 10) {
  return db.query(`
    SELECT * FROM products
    WHERE 
      to_tsvector('english', name || ' ' || COALESCE(description, '')) 
      @@ plainto_tsquery('english', $1)
      AND is_active = true
    ORDER BY ts_rank(
      to_tsvector('english', name || ' ' || COALESCE(description, '')),
      plainto_tsquery('english', $1)
    ) DESC
    LIMIT $2
  `, [query, limit]);
}
```

---

## Authentication

### JWT Token Structure
```json
{
  "sub": "user-uuid",
  "email": "user@example.com",
  "iat": 1677649200,
  "exp": 1677735600
}
```

### Session/Cart Handling for Guests
- Generate a `sessionId` cookie for anonymous users
- Link cart to `sessionId` for guests
- Merge guest cart with user cart on login

---

## Environment Variables

```env
# Database
DATABASE_URL=postgresql://user:pass@localhost:5432/trilok

# Authentication
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=24h

# File Storage (for images)
AWS_S3_BUCKET=trilok-assets
AWS_ACCESS_KEY_ID=xxx
AWS_SECRET_ACCESS_KEY=xxx

# Email Service
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=noreply@trilok.com
SMTP_PASS=xxx

# App
APP_URL=https://trilok.com
API_URL=https://api.trilok.com
```

---

## Tech Stack Recommendations

| Layer | Technology | Reason |
|-------|------------|--------|
| **Runtime** | Node.js / Bun | JavaScript ecosystem, fast |
| **Framework** | Express / Fastify / Hono | Lightweight, flexible |
| **Database** | PostgreSQL | Reliable, full-text search, JSON support |
| **ORM** | Prisma / Drizzle | Type-safe, migrations |
| **Cache** | Redis | Sessions, cart caching |
| **File Storage** | AWS S3 / Cloudinary | Product images |
| **Email** | SendGrid / Resend | Transactional emails |
| **Auth** | JWT + httpOnly cookies | Secure, stateless |

---

## File Upload Endpoints (Admin)

```
POST /api/admin/upload/product-image    → /images/products/{uuid}.{ext}
POST /api/admin/upload/banner-image     → /images/hero/{uuid}.{ext}
POST /api/admin/upload/deal-image       → /images/deals/{uuid}.{ext}
POST /api/admin/upload/category-icon    → /images/categories/{uuid}.{ext}
```

---

## Rate Limiting Recommendations

| Endpoint | Limit |
|----------|-------|
| `/auth/*` | 10 requests/minute |
| `/products/search` | 30 requests/minute |
| `/cart/*` | 60 requests/minute |
| `/newsletter/subscribe` | 5 requests/minute |
| General API | 100 requests/minute |

---

## Next Steps

1. Set up database with migrations
2. Implement authentication endpoints
3. Build product/category CRUD
4. Implement cart functionality
5. Add CMS endpoints for banners/deals
6. Set up file upload for images
7. Add search functionality
8. Implement checkout flow
