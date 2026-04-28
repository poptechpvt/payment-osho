# Osho Payment - Next.js Replication Prompt

## Context

You're building a premium payment landing page for **OshoPlay** - an audio content platform offering Osho teachings. This is a spiritual, meditation-focused brand that needs a sophisticated, warm, and premium feel. The payment page should feel like an invitation to enlightenment, not a typical e-commerce checkout.

---

## Project Overview

**Purpose:** Payment checkout page that handles phone-based authentication, initiates payments via PhonePe, verifies payment status, and redirects users accordingly.

**Current Stack:**
- React 19 + Vite 8
- Tailwind CSS v4
- Framer Motion for animations
- Supabase (auth, database, edge functions)
- PhonePe API for payments

---

## Design System

### Theme: "Golden Enlightenment"

```css
/* Core Colors */
--color-osh-dark: #121212;        /* Deep black background */
--color-osh-card: #1a1a1a;        /* Card surfaces */
--color-osh-gold: #d4af37;       /* Primary accent - warm gold */
--color-osh-gold-hover: #b5952f; /* Gold hover state */
--color-osh-gold-muted: #d4af3780; /* 50% opacity gold */

/* Typography */
--font-sans: "Inter", system-ui, sans-serif;
--font-serif: "Playfair Display", Georgia, serif; /* For quotes */

/* Background Effects */
background: radial-gradient(ellipse at top, #2a2618 0%, #121212 60%, #121212 100%);
/* Success: radial-gradient circle at center, #166534 0%, #121212 50% (green) */
/* Error: radial-gradient circle at center, #7f1d1d 0%, #121212 50% (red) */
```

### Design Principles
1. **Minimal Luxury** - Dark backgrounds, gold accents, generous whitespace
2. **Spiritual Undertones** - Use quotes, subtle glows, elegant typography
3. **Smooth Animations** - Staggered reveals, spring physics, subtle hover states
4. **Trust Signals** - Security badges, guarantee messaging, social proof

---

## Payment Flow Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              PAYMENT FLOW                                    │
└─────────────────────────────────────────────────────────────────────────────┘

1. oshoplay.in (existing app)
   └── User clicks "Buy ₹199"
   └── Redirect to: payment.milovoice.pro/?phone=+919XXXXXXXXX&userId=xxx

2. payment.milovoice.pro (NEW - what you're building)
   └── Display checkout page
   └── User clicks "Pay Now"
   └── Call phonepe-initiate edge function
   └── Redirect to PhonePe payment page

3. PhonePe Payment Gateway
   └── User completes payment on PhonePe
   └── PhonePe redirects to: payment.milovoice.pro/callback?orderId=xxx

4. payment.milovoice.pro/callback (NEW)
   └── Poll phonepe-verify for payment status
   └── If COMPLETED → /success
   └── If FAILED → /error

5. payment.milovoice.pro/success (NEW)
   └── Show success animation
   └── Auto-redirect to: https://oshoplay.in/login?unlocked=true

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

SECURITY REQUIREMENTS:

1. PhonePe Callback URL must be set to: https://payment.milovoice.pro/callback
   - PhonePe will ONLY redirect here (not oshoplay)
   - This isolates payment handling to your domain

2. Signature Verification:
   - All PhonePe responses include a checksum/signature
   - Verify signature server-side in edge function BEFORE processing
   - Never trust client-side payment status

3. Data Isolation:
   - payment.milovoice.pro handles ALL payment logic
   - oshoplay only receives: "user clicked buy" → redirect
   - oshoplay receives back: "unlocked=true" → grant access

4. Required URL Params (from oshoplay → payment):
   - phone: User's phone number
   - userId: oshoplay user ID (for linking after payment)
   - Optional: session token or signed JWT for verification

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

## Pages & Routes

### 1. `/` or `/checkout` - CheckoutPage

**Purpose:** Main payment page with pricing and call-to-action

**URL Params (from oshoplay.in):**
```
/checkout?phone=+919XXXXXXXXX&userId=xxx
```

**Core Features:**
- Phone number displayed (masked: +91*******94 for privacy)
- User ID stored in session/state for later reference
- Display crossed-out original price (₹999) and sale price (₹199)
- Feature list with animated check icons
- Osho quote in serif font (Playfair Display)
- "Buy Access Now" button with gold gradient and glow
- Loading state with spinner
- Error state with red alert box

**Behavior:**
1. On mount, read `phone` and `userId` from URL search params
2. Validate required params - show error if missing
3. On button click, call `phonepe-initiate` with `{ phone, userId, amount: 199 }`
4. On success, redirect to `data.redirectUrl` (PhonePe)
5. On error, show error message below button

**Security:** PhonePe only sees `payment.milovoice.pro` - oshoplay user data stays isolated

**UI Components:**
- Badge: `border border-osh-gold/30 rounded-full px-4 py-1`
- Price display: Large numerals with ₹ symbol
- Feature items: `CheckCircle2` icon + text
- CTA Button: `bg-osh-gold rounded-full shadow-[0_0_40px_rgba(212,175,55,0.3)]`
- Trust badges: Shield + Refresh icons at bottom

---

### 2. `/callback` - CallbackPage

**Purpose:** Payment verification page after returning from PhonePe

**Core Features:**
- Read `orderId` or `merchantOrderId` from URL search params
- Show spinning loader with "Verifying Payment" text
- Poll `phonepe-verify` edge function up to 5 times (3s intervals)

**Behavior:**
1. If no orderId → redirect to `/error`
2. Call `phonepe-verify` with `{ orderId }`
3. If `COMPLETED` → redirect to `/success`
4. If `FAILED` or `CANCELLED` → redirect to `/error`
5. If `PENDING` → retry (max 5 retries)
6. After 5 failed retries → redirect to `/error`

**UI Components:**
- Centered spinner (`Loader2` from lucide-react, animate-spin)
- Attempt counter text
- Radial gradient background (amber/brown tones)

---

### 3. `/success` - SuccessPage

**Purpose:** Payment confirmation and redirect

**Core Features:**
- Large green checkmark with spring animation
- "Payment Received" heading
- "Your lifetime access has been unlocked" message
- Auto-redirect to `https://oshoplay.in/login` after 3.5s
- Spinner indicator showing redirect countdown

**UI Components:**
- Green check circle: `bg-green-500 shadow-[0_0_40px_rgba(34,197,94,0.4)]`
- Staggered text animations (0.2s, 0.3s, 0.4s delays)
- Spinner with "Redirecting to login..." text

---

### 4. `/error` - ErrorPage

**Purpose:** Payment failure notification

**Core Features:**
- Red X icon with spring animation
- "Payment Failed" heading
- "We couldn't process your payment. Please try again." message
- Auto-redirect to `https://oshoplay.in` after 4s
- "Return immediately" button for manual redirect

**UI Components:**
- Red X circle: `bg-red-500 shadow-[0_0_40px_rgba(239,68,68,0.4)]`
- Manual return button in gold

---

## Database Schema (Supabase)

### Tables

```sql
-- Profiles (user accounts)
profiles (
  id uuid PRIMARY KEY,
  phone text UNIQUE,
  display_name text,
  access_code text,
  is_admin boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
)

-- Subscriptions (payment records)
subscriptions (
  id uuid PRIMARY KEY,
  user_id uuid REFERENCES profiles,
  phone text,
  razorpay_order_id text UNIQUE,
  razorpay_payment_id text,
  razorpay_signature text,
  amount integer,
  currency text DEFAULT 'INR',
  status subscription_status ('active', 'cancelled', 'expired', 'pending'),
  purchased_at timestamptz,
  expires_at timestamptz,
  created_at timestamptz DEFAULT now()
)

-- Series (audio content collections)
series (
  id uuid PRIMARY KEY,
  slug text UNIQUE NOT NULL,
  title text NOT NULL,
  subtitle text,
  description text,
  cover_url text,
  cover_color text,
  episode_count integer DEFAULT 0,
  total_duration text,
  sort_order integer DEFAULT 0,
  is_featured boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
)

-- Audios (individual tracks)
audios (
  id uuid PRIMARY KEY,
  series_id uuid REFERENCES series,
  episode_number integer,
  title text NOT NULL,
  audio_url text NOT NULL,
  duration_seconds integer,
  sort_order integer DEFAULT 0,
  created_at timestamptz DEFAULT now()
)

-- Playback Progress
playback_progress (
  id uuid PRIMARY KEY,
  user_id uuid,
  audio_id uuid,
  position integer DEFAULT 0,
  status playback_status ('not_started', 'in_progress', 'completed'),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(user_id, audio_id)
)

-- BGM Tracks
bgm_tracks (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  audio_url text NOT NULL,
  created_at timestamptz DEFAULT now()
)

-- Background GIFs
background_gifs (
  id uuid PRIMARY KEY,
  title text NOT NULL,
  gif_url text NOT NULL,
  created_at timestamptz DEFAULT now()
)
```

### Storage Buckets
- `audios` (private, 50MB limit, audio/*)
- `covers` (public, 2MB limit, image/*)
- `bgm` (private, 10MB limit, audio/*)

---

## Supabase Edge Functions

### `phonepe-initiate`
**Purpose:** Create PhonePe order and return redirect URL

**Request:**
```json
{ "phone": "+919XXXXXXXXX", "amount": 199, "userId": "xxx" }
```

**Response (success):**
```json
{ "success": true, "redirectUrl": "https://api-preprod.phonepe.com/apis/hermes/pg/v1/pay/xxx" }
```

**Response (error):**
```json
{ "success": false, "error": "Error message" }
```

**Logic:**
1. Validate request params
2. Create unique order ID: `order_{timestamp}_{random}`
3. Create PhonePe payload:
   ```json
   {
     "merchantId": PHONEPE_MERCHANT_ID,
     "merchantTransactionId": order_id,
     "merchantUserId": userId,
     "amount": 19900, // in paisa
     "callbackUrl": "https://payment.milovoice.pro/callback",
     "mobileNumber": phone,
     "paymentInstrument": { "type": "PAY_PAGE" }
   }
   ```
4. Generate X-VERIFY header: `SHA256(base64(payload) + "/pg/v1/pay" + SALT_KEY) + "###" + SALT_INDEX`
5. POST to PhonePe API
6. Store order in subscriptions table with status 'pending'
7. Return `data.instrumentResponse.redirectInfo.url`

**Critical:** The `callbackUrl` in PhonePe payload MUST be your domain - PhonePe will only redirect there!

---

### `phonepe-verify`
**Purpose:** Verify payment status after callback

**Request:**
```json
{ "orderId": "order_xxxx" }
```

**Response:**
```json
{ "status": "COMPLETED" | "FAILED" | "CANCELLED" | "PENDING" }
```

**Logic:**
1. Query Razorpay/PhonePe API for order status
2. Update subscription record
3. Return status

---

## Environment Variables

```env
# Supabase (both client + edge functions)
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...  # For edge functions only, NEVER expose

# PhonePe Payment Gateway (Server-side only - NEVER expose these!)
PHONEPE_MERCHANT_ID=PXXXXXX
PHONEPE_SALT_KEY=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
PHONEPE_SALT_INDEX=1
PHONEPE_BASE_URL=https://api-preprod.phonepe.com/apis/hermes
# For production: https://api.phonepe.com/apis/hermes/pg/v1/pay

# Domain Configuration
NEXT_PUBLIC_SITE_URL=https://payment.milovoice.pro
CALLBACK_BASE_URL=https://payment.milovoice.pro
```

---

## Deployment (Dokploy VPS)

### Prerequisites
- VPS with Docker installed
- Domain configured: `payment.milovoice.pro`
- SSL certificate (auto via Let's Encrypt in Dokploy)

### PhonePe Merchant Configuration
Before going live, configure in PhonePe Merchant Dashboard:
- **Callback URL:** `https://payment.milovoice.pro/callback`
- **Redirect URL:** `https://payment.milovoice.pro/success`
- **Allowed Domains:** Only `payment.milovoice.pro` should be whitelisted

### Dokploy Setup Steps

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin https://github.com/your-org/osho-payment.git
   git push -u origin main
   ```

2. **Connect to Dokploy**
   - Log into Dokploy dashboard
   - Add new project → Connect GitHub repo
   - Select `osho-payment` repository

3. **Configure Build**
   - Build Command: `npm run build`
   - Output Directory: `.next`
   - Install Command: `npm install`
   - Node Version: 20.x

4. **Environment Variables**
   - Add all environment variables in Dokploy dashboard
   - Mark sensitive ones as secret

5. **Domains**
   - Add domain: `payment.milovoice.pro`
   - Enable SSL (Let's Encrypt)

6. **Deploy**
   - Click "Deploy" or push to trigger auto-deploy
   - Monitor logs for any errors

### Docker (Alternative)

```dockerfile
# Dockerfile
FROM node:20-alpine AS deps
WORKDIR /app
COPY package*.json ./
RUN npm ci

FROM node:20-alpine AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN npm run build

FROM node:20-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
```

---

## Animation Specifications

### Framer Motion Presets

**Checkout Page:**
```jsx
// Card entrance
initial={{ opacity: 0, y: 20 }}
animate={{ opacity: 1, y: 0 }}
transition={{ duration: 0.6, ease: "easeOut" }}

// Feature items (staggered)
initial={{ opacity: 0, x: -10 }}
animate={{ opacity: 1, x: 0 }}
transition={{ delay: 0.3 + (idx * 0.1) }}

// CTA Button hover
whileHover={{ scale: 1.02 }}
whileTap={{ scale: 0.98 }}
```

**Success/Error Pages:**
```jsx
// Container
initial={{ scale: 0.8, opacity: 0 }}
animate={{ scale: 1, opacity: 1 }}
transition={{ duration: 0.5, type: "spring", bounce: 0.4 }}

// Icon (delayed)
initial={{ scale: 0 }}
animate={{ scale: 1 }}
transition={{ delay: 0.2, type: "spring", bounce: 0.6 }}

// Text (staggered)
initial={{ y: 20, opacity: 0 }}
animate={{ y: 0, opacity: 1 }}
transition={{ delay: 0.3 }}
```

**Callback Page:**
```jsx
// Simple fade
initial={{ opacity: 0 }}
animate={{ opacity: 1 }}
```

---

## Component Inventory

### `CheckoutCard`
- Container with gold border, rounded-3xl, shadow-2xl
- Price display section with strikethrough
- Feature list with icons
- CTA button with loading state
- Trust badges footer

### `PaymentStatusIcon`
- Props: `type: 'success' | 'error' | 'loading'`
- Circular container with animated icon
- Glow effect matching status color

### `AnimatedText`
- Props: `children`, `delay`
- Staggered fade-up animation

### `GoldButton`
- Props: `onClick`, `loading`, `disabled`, `children`
- Gold gradient background
- Hover glow effect
- Press scale animation
- Spinner in loading state

### `BackgroundGlow`
- Props: `variant: 'amber' | 'green' | 'red'`
- Radial gradient overlay

---

## Responsive Breakpoints

```css
/* Mobile First */
/* sm: 640px - Full width cards */
/* md: 768px - Comfortable padding */
/* lg: 1024px - Desktop layout */
```

- Cards: `p-8 md:p-10` padding
- Typography: `text-3xl md:text-4xl` for headings
- Price: `text-7xl` always

---

## Accessibility

- All interactive elements have focus states
- Color contrast meets WCAG AA
- Screen reader announcements for payment status
- Keyboard navigation for all actions
- Reduced motion support via `prefers-reduced-motion`

---

## Error Handling

| Scenario | User Experience |
|----------|------------------|
| No phone in URL | Error message: "Please access from app" |
| Network error | Red alert box with retry option |
| Payment declined | Redirect to error page |
| Timeout (5 retries) | Redirect to error page |
| Invalid order | Redirect to error page |

---

## Performance Targets

- First Contentful Paint: < 1.5s
- Largest Contentful Paint: < 2.5s
- Time to Interactive: < 3s
- Lighthouse Score: > 90

---

## Testing Checklist

- [ ] URL params (`phone`, `userId`) parsing from oshoplay redirect
- [ ] Payment initiation flow (edge function called, PhonePe URL returned)
- [ ] PhonePe redirect (user completes payment on PhonePe domain)
- [ ] PhonePe redirects back to payment.milovoice.pro/callback only
- [ ] Payment verification polling (up to 5 retries)
- [ ] Success redirect to https://oshoplay.in/login?unlocked=true
- [ ] Error redirect to https://oshoplay.in
- [ ] Loading states during async operations
- [ ] Error message display
- [ ] Mobile responsive layout
- [ ] All animations smooth (60fps)
- [ ] SSL certificate valid (Dokploy auto-provisions)
- [ ] Environment variables configured in Dokploy
- [ ] Edge functions deployed to Supabase
- [ ] PhonePe merchant dashboard callback URL set to payment.milovoice.pro
- [ ] Payment isolation verified (PhonePe never sees oshoplay domain)
