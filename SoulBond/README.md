# 💜 SoulBond - Premium Dating App for Marriage

A dating-app prototype focused on serious relationships and marriage. The web preview includes Supabase-backed profiles, mutual matches and chat; other screens and integrations remain incomplete or demonstrative.

## Web preview: Supabase dashboard

The local web preview uses Supabase email/password authentication and its own `sb_` tables. It does not migrate browser-only demo accounts.

1. Add your project URL and **publishable** (or legacy anon) key to `.env.local` as `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY`. Never use a secret or service-role key.
2. Run `backend/sql/web_dashboard.sql` once in the SQL Editor of a Supabase **test project**. It creates tables, storage policies and a private photo bucket and enables message updates in the realtime publication. Profile details and signed photo URLs are readable by authenticated members.
3. Configure the Supabase Auth site URL and redirect allowlist for the preview origin, such as `http://localhost:3001/`, so email confirmation and password recovery links return to the app.
4. Start the preview with `node test-server.js`. The default port is 3000; in PowerShell, use `$env:PORT='3001'; node test-server.js` to select another port.

For the existing web dashboard, `npm run build` copies the production web files into `dist/`; it does not build the incomplete Expo app. For Vercel, set the project root to `SoulBond` and configure `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` as environment variables for each deployment environment. Use only a publishable or legacy anon key, never a secret or service-role key. The deployed `/api/public-config` function returns these public values to the browser. Add each Vercel origin to Supabase Auth's site URL or redirect allowlist as appropriate. The SQL migrations below must also be applied to the intended Supabase project.

New members complete their profile after signing in. Two members become a match after mutual likes, and matched members can exchange live messages. Sign-up may require email confirmation according to the project's Supabase Auth settings. The support screen remains a browser-only demo and is not connected to this dashboard.

### Free web features and safety migration

The web preview supports English, Hindi, and Urdu (including right-to-left layout); the selected language is saved in this browser. Discover has an age filter (default 18–45, maximum 80). Members can edit their profile and change their photo from Profile; selected JPEG, PNG, or WebP images up to 5 MB are compressed to at most 300,000 bytes before upload. Signup phone numbers are optional; when provided, choose a calling code and enter 6–15 digits.

The public homepage includes matching, safety and privacy information. The terms, full privacy policy and support contact are placeholders until the business supplies them. The support form is a browser-only demo: it stores entries locally and does not send them to a support team.

The member dashboard uses a mobile-sized layout and a light/dark theme switch, saved in this browser. Matches appear in a photo strip and open the existing chat. Likes appear in a photo grid with a profile preview and Like Back. Pass and Like use the existing swipe system. Rewind and Super Like are disabled placeholders; unread badges are not available.

To enable block and report, run `backend/sql/web_safety.sql` **after** `web_dashboard.sql` in the Supabase SQL Editor. Test the migration in a separate test project before applying it to an existing production branch. It preserves existing matches and messages while preventing blocked pairs from accessing each other's profiles, new photo links, matches, swipes, and messages. Previously issued signed photo links can remain usable until they expire, and already downloaded photos cannot be recalled.

Run `backend/sql/web_nearby.sql` **after** both preceding migrations, then `backend/sql/web_discovery_distance.sql`, then `backend/sql/web_discovery_filters.sql`, in a test project first. The filter migration is required for discovery and editing profiles with the updated web app. Members can add an optional relationship intention and interests in Profile. Discover filters intersect with their existing gender preferences; multiple selected interests match any one interest. Existing profiles have no intention or interests until updated. Reset changes the draft; Apply saves it for the current session. Relax filters clears the strict filters without changing age or distance.

If Discover reports that setup is incomplete, check that all five web SQL scripts above were applied in order to the Supabase project used by the preview, then retry. A stalled discovery request offers a retry after 12 seconds; location lookup errors are shown in Profile rather than replacing discovery errors.

Verification is an administrator review decision, not an automatic identity check. Members cannot mark themselves verified. Existing profiles are unverified by default. Recent activity means a recorded dashboard visit within seven days; the app records activity on navigation, at most once every five minutes. It is not a continuous online-status indicator.

Run `backend/sql/web_account_requests.sql` after `web_dashboard.sql`, first in a test project, to accept verification and deletion requests. The Profile password form uses Supabase Auth's password update.

### Admin portal

After all five web SQL scripts and the account-request script above, apply `supabase/migrations/20261210190000_admin_panel.sql` in a test project first. The earlier web scripts are not included in the Supabase migrations folder and must already exist before applying this migration. Before applying it, create and confirm the designated admin email account and complete its profile through onboarding. The migration promotes that existing profile without changing its details. It rolls back if the account is missing, unconfirmed, banned, ambiguous, or has no profile; it does not create an account or invent profile details.

Apply `supabase/migrations/20261210200000_admin_roles.sql` next, first in a test project. It migrates existing administrators to the `admin` role and keeps the legacy `is_admin` flag in sync. Only active administrators can access the portal and change roles or moderation flags. The `moderator` role is a label for now; it does not grant admin access or moderation permissions.

Visit `/admin` and sign in with that user's email and password. The portal uses a separate browser session and provides dashboard, member, verification, match activity, safety and deletion views. Match activity exposes message counts, not message content. The member profile currently stores one photo and no city; its interests come from profile vibes. Verification is backed by `sb_verified_profiles`; banning restricts database and storage access as well as discovery. Existing signed photo URLs remain valid until expiry.

Permanent deletion requires the server-only `SUPABASE_SERVICE_ROLE_KEY` and `EXPO_PUBLIC_SUPABASE_URL` environment variables on Vercel. Never expose the service-role key through a public-prefixed variable, browser code, or source control. The endpoint verifies the caller's Supabase session and administrator status, bans the target, deletes their profile photos, and then deletes the Auth user and related cascading records. Admin accounts cannot be deleted through this endpoint. For local `test-server.js`, supply those two server environment variables before starting the process. A failed deletion may leave the account banned; retry it after resolving the error. A server interruption may leave a deletion request in `processing`; inspect the account and storage before manually returning that request to `pending` in the SQL Editor.

In Profile, a member can choose a country and explicitly enable browser location (HTTPS or localhost and location permission required), or remove the stored location. Coordinates are rounded to 0.1 degrees before upload and stored in a row visible only to its owner. The Discover distance slider prioritizes eligible, unblocked profiles within the selected approximate radius (50 km by default), followed by the selected country and then the world; it does not exclude distant profiles. Distances are approximate and appear only for profiles within that radius with location enabled. The selected country is self-reported, and rounding makes the radius boundary approximate. Other members may still infer someone's general area from proximity or ranking. Profiles without location remain discoverable globally. Matching continues to require mutual likes.

Google sign-in is not currently offered in the web preview.

Reports can be resolved in the admin portal; review is not automatic. Blocking has no self-service unblock screen yet. Payments, premium locks, and currency conversion are not enabled in the web dashboard.

## 🚀 Quick Start

### Prerequisites
- Node.js 16+
- npm or yarn
- Expo CLI: `npm install -g expo-cli`
- Supabase account (free tier available)
- Razorpay account (business account required for production)

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/soulbond.git
cd SoulBond

# Install dependencies
npm install

# or with yarn
yarn install

# Copy environment file
cp .env.example .env.local

# Update .env.local with your credentials
```

## ⚙️ Configuration

### 1. Supabase Setup

1. Create a new Supabase project at https://supabase.com
2. Run the SQL schema from `backend/sql/schema.sql` in your Supabase SQL editor
3. Update your `.env.local`:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
   ```

### 2. Razorpay Setup

1. Create a Razorpay account at https://razorpay.com
2. Get your Key ID and Secret from the Razorpay Dashboard
3. Add to `.env.local`:
   ```
   EXPO_PUBLIC_RAZORPAY_KEY_ID=your-key-id
   RAZORPAY_KEY_SECRET=your-secret-key
   ```

### 3. Google OAuth Setup

1. Go to https://console.cloud.google.com
2. Create a new project
3. Enable Google Sign-In API
4. Create OAuth 2.0 credentials (iOS, Android, Web)
5. Add to `.env.local`:
   ```
   EXPO_PUBLIC_GOOGLE_CLIENT_ID=your-client-id.apps.googleusercontent.com
   ```

### 4. Apple Sign-In Setup

1. Go to Apple Developer Account
2. Create App IDs with Sign-In enabled
3. Add to `.env.local`:
   ```
   APPLE_TEAM_ID=your-team-id
   APPLE_KEY_ID=your-key-id
   APPLE_PRIVATE_KEY=your-private-key
   ```

## 📱 Project Structure

```
SoulBond/
├── app/
│   ├── auth/                      # Authentication screens
│   │   ├── LoginScreen.tsx
│   │   ├── SignUpScreen.tsx
│   │   ├── OTPVerificationScreen.tsx
│   │   ├── ProfileSetupScreen.tsx
│   │   ├── CompatibilityQuizScreen.tsx
│   │   └── SelfieVerificationScreen.tsx
│   ├── (tabs)/                    # Main app tabs
│   │   ├── DiscoveryScreen.tsx    # Swipe/matching
│   │   ├── ChatsScreen.tsx        # Messages
│   │   ├── MatchesScreen.tsx      # Matched users
│   │   └── ProfileScreen.tsx      # User profile
│   ├── chat/                      # Chat screens
│   │   ├── ChatDetailScreen.tsx
│   │   └── CoupleModeScreen.tsx   # Exclusive mode
│   ├── profile/                   # Profile screens
│   │   ├── ProfileDetailScreen.tsx
│   │   ├── SubscriptionScreen.tsx # Premium plans
│   │   └── WalletScreen.tsx       # Coins & transactions
│   └── RootNavigator.tsx          # Navigation setup
├── components/
│   ├── ui/                        # Reusable components
│   │   └── Button.tsx             # Button, Input, Card, Badge
│   ├── cards/                     # Specialized cards
│   └── modals/                    # Modal components
├── services/
│   ├── auth/
│   │   └── authService.ts         # Auth logic (OTP, Google, Apple, Email)
│   ├── database/
│   │   ├── supabase.ts            # Supabase client & types
│   │   ├── userService.ts         # User profile operations
│   │   └── matchingService.ts     # Matching & compatibility
│   ├── payment/
│   │   └── paymentService.ts      # Razorpay, subscriptions, wallets
│   └── realtime/
│       └── realtimeService.ts     # WebSocket for chat
├── hooks/
│   └── useStore.ts                # Zustand state management
├── constants/
│   ├── theme.ts                   # Colors, sizes, fonts
│   ├── pricing.ts                 # Subscription & coin packs
│   └── data.ts                    # Quiz questions, options
├── utils/
│   └── mockData.ts                # Mock users for testing
├── admin-dashboard/               # Web admin panel
│   └── src/
│       └── AdminDashboard.tsx     # Analytics & management
└── backend/
    ├── sql/
    │   └── schema.sql             # PostgreSQL schema
    └── functions/                 # Serverless functions
        ├── payments/              # Payment webhooks
        └── admin/                 # Admin functions
```

## 🎨 Design System

### Colors (Warm & Trustworthy)
- **Primary Rose**: `#D4596B` - Main action color
- **Secondary Navy**: `#1E3A5F` - Secondary actions
- **Accent Rose**: `#F5A6BA` - Highlights
- **Background White**: `#FFFFFF` - Clean backgrounds
- **Surface Beige**: `#F9F5F3` - Cards & surfaces

### Subscription Plans (₹ INR)

| Plan | Duration | Price | Monthly Rate | Benefits |
|------|----------|-------|--------------|----------|
| Gold | 1 Month | ₹499 | ₹499/mo | Unlimited likes, See who liked you |
| Gold | 3 Months | ₹1,199 | ₹399/mo | ⭐ Popular - Advanced filters, Video calls |
| Platinum | 6 Months | ₹1,999 | ₹333/mo | Premium support, Weekly boosts, AI suggestions |

### Coin Packs (₹ INR)

| Coins | Price | Discount | Use Case |
|-------|-------|----------|----------|
| 50 | ₹49 | - | Super Like, Priority message |
| 200 | ₹149 | 10% off | Super Likes & boosts |
| 500 | ₹299 | 25% off | Frequent users |
| 1500 | ₹799 | 40% off | Power users |

## 🔑 Key Features Implemented

### 1. Authentication & Onboarding ✅
- Indian phone number OTP (+91)
- Google sign-in
- Apple sign-in
- Email/password signup
- 6-step profile wizard
- Selfie verification with liveness detection
- Voice prompt recording

### 2. Discovery & Matching ✅
- Compatibility questionnaire (12 questions)
- Swipe card interface (Like/Pass/Rewind/Super Like)
- Compatibility score calculation (0-100%)
- Real-time match notifications
- Advanced filters (age, distance, religion, education)

### 3. Real-Time Chat ✅
- 1-on-1 messaging
- Read receipts & typing indicators
- Voice message support
- Image sharing
- Icebreaker questions for conversation starters

### 4. Couples Mode ✅
- Exclusive profile mode for committed couples
- Relationship milestones tracker
- Shared bucket list
- Compatibility check-ins

### 5. Monetization (Complete) ✅
- **Subscriptions**: Gold (1mo, 3mo) & Platinum (6mo) plans
- **Coin Packs**: 50, 200, 500, 1500 coins
- **Feature Costs**:
  - Profile Boost: ₹99
  - Super Like Pack (5): ₹149
  - Priority Message: ₹79
  - Video Call Minutes (30): ₹129
- **Razorpay Integration**: UPI, Cards, Net Banking
- **GST Calculation**: Automatic 18% GST for India
- **Invoicing**: Auto-generated PDF receipts

### 6. Admin Dashboard ✅
- Real-time revenue tracking
- Subscription & transaction management
- User report handling
- Pricing management
- Verification queue management

### 7. Safety & Trust ✅
- Block/Report users
- Selfie verification badge
- Privacy toggles
- Account pause/delete
- Emergency contact feature

## 🧪 Testing

### Mock Data
The app includes complete mock data for immediate testing:

```typescript
// In utils/mockData.ts
- 4 female profiles (Priya, Anjali, Deepika, Neha)
- 3 male profiles (Rahul, Arjun, Vikram)
- Sample messages & wallet data
- Subscription data
```

### Running the App

```bash
# Start Expo
npm start
# or
expo start

# Press 'i' for iOS simulator
# Press 'a' for Android emulator
# Press 'w' for web

# Or scan QR code with Expo Go app on physical device
```

### Testing Payment Flow

1. Navigate to Subscription screen
2. Select any plan
3. App will show a demo payment prompt
4. Click "Complete Payment (Demo)" to simulate successful transaction
5. Check wallet coins update in real-time

## 📊 Database Schema

### Core Tables
- **users** - User profiles with verification status
- **likes** - Likes and super likes
- **matches** - Mutual matches between users
- **compatibility_scores** - Calculated compatibility percentage
- **messages** - Chat messages with encryption ready
- **couples_mode** - Exclusive couples features
- **subscriptions** - Active subscriptions
- **wallets** - User coin balances
- **transactions** - Payment history with invoices
- **referrals** - Referral tracking & rewards
- **blocked_users** - Safety features
- **reports** - User reports for moderation

### Row Level Security (RLS)
All tables include PostgreSQL RLS policies for data privacy:
- Users can only see their own profile + matched users
- Messages are strictly filtered by match
- Wallets are user-exclusive

## 🌐 API Endpoints (Backend)

### Payment Webhooks
```
POST /api/webhooks/razorpay - Payment verification
```

### Admin APIs
```
GET /api/admin/revenue - Revenue dashboard
POST /api/admin/users/:id/ban - Ban user
GET /api/admin/reports - Moderation queue
POST /api/admin/pricing - Update pricing
```

## 🔐 Security Features

1. **Authentication**: Supabase Auth with OTP
2. **Data Encryption**: HTTPS + TLS in transit
3. **RLS Policies**: Fine-grained access control
4. **Payment Security**: PCI-DSS compliant via Razorpay
5. **Verification**: Selfie + ID verification
6. **Privacy**: GDPR ready, data deletion on request

## 📈 Analytics & Logging

Integrated logging for:
- User signup flow
- Match events
- Payment transactions
- Error tracking
- Selfie verification status

## 🚀 Deployment

### Mobile App (iOS/Android)
```bash
# Build for production
eas build --platform ios
eas build --platform android

# Submit to stores
eas submit --platform ios
eas submit --platform android
```

### Admin Dashboard
```bash
# Build for production
npm run build

# Deploy to Vercel, Netlify, or your server
vercel deploy
```

### Backend (Serverless)
Deploy payment webhooks to Supabase Edge Functions or your preferred serverless platform.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see LICENSE file for details.

## 💬 Support

For issues, questions, or feature requests:
- Open an issue on GitHub
- Email: support@soulbond.app
- WhatsApp: +91-XXXXXXXXXX

## 🎯 Roadmap

- [ ] Video calling integration (Agora)
- [ ] AI-powered match suggestions
- [ ] Live events & group hangouts
- [ ] Wedding planning tools
- [ ] Family profile verification
- [ ] Background checks integration
- [ ] Multi-language support (Hindi, Tamil, Telugu, Marathi)
- [ ] Desktop web app

---

**Made with 💜 for meaningful relationships in India**
