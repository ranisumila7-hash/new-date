-- SoulBond Database Schema (PostgreSQL via Supabase)

-- ===== USERS TABLE =====
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT auth.uid(),
  created_at TIMESTAMP DEFAULT now(),
  
  -- Basic Info
  phone_number VARCHAR(15) UNIQUE,
  email VARCHAR(255) UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  age INT NOT NULL CHECK (age >= 18 AND age <= 120),
  gender VARCHAR(50) NOT NULL, -- 'Male', 'Female', 'Non-binary'
  bio TEXT,
  
  -- Location
  city VARCHAR(100) NOT NULL,
  state VARCHAR(100),
  latitude FLOAT,
  longitude FLOAT,
  
  -- Profile Details
  height_cm INT,
  religion VARCHAR(100),
  caste_community VARCHAR(100),
  education VARCHAR(100),
  profession VARCHAR(100),
  income_lpa INT, -- Annual income in LPA (Lakhs Per Annum)
  lifestyle_smoking BOOLEAN DEFAULT false,
  lifestyle_drinking BOOLEAN DEFAULT false,
  lifestyle_vegetarian BOOLEAN DEFAULT false,
  
  -- Relationship Intent
  relationship_intent VARCHAR(100), -- 'Dating to Marry', 'Looking for a Life Partner', 'Marriage'
  marriage_timeline VARCHAR(100), -- 'Within 1 year', '1-2 years', '2+ years'
  
  -- Verification
  is_verified BOOLEAN DEFAULT false,
  phone_verified BOOLEAN DEFAULT false,
  email_verified BOOLEAN DEFAULT false,
  selfie_verified BOOLEAN DEFAULT false,
  verification_at TIMESTAMP,
  
  -- Photos & Media
  profile_photos JSONB DEFAULT '[]', -- Array of photo URLs
  voice_prompt_url TEXT,
  selfie_url TEXT,
  
  -- Status
  online_status BOOLEAN DEFAULT false,
  last_seen TIMESTAMP,
  account_paused BOOLEAN DEFAULT false,
  account_deleted BOOLEAN DEFAULT false,
  
  -- Preferences (for discovery filters)
  preference_age_min INT DEFAULT 18,
  preference_age_max INT DEFAULT 60,
  preference_distance_km INT DEFAULT 100,
  preference_religions JSONB DEFAULT '[]',
  preference_education JSONB DEFAULT '[]',
  
  -- Timestamps
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== COMPATIBILITY QUESTIONNAIRE =====
CREATE TABLE compatibility_responses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT now(),
  
  -- Questions (store as JSON for flexibility)
  responses JSONB NOT NULL, -- { question_id: answer, ... }
  
  UNIQUE(user_id)
);

-- ===== LIKES & MATCHES =====
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  liked_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  is_super_like BOOLEAN DEFAULT false,
  comment TEXT,
  
  UNIQUE(user_id, liked_user_id),
  CHECK (user_id != liked_user_id)
);

CREATE TABLE matches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id_1 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id_2 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  is_exclusive BOOLEAN DEFAULT false,
  exclusive_since TIMESTAMP,
  
  UNIQUE(user_id_1, user_id_2),
  CHECK (user_id_1 < user_id_2)
);

-- ===== COMPATIBILITY SCORES =====
CREATE TABLE compatibility_scores (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id_1 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user_id_2 UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  compatibility_percentage INT CHECK (compatibility_percentage >= 0 AND compatibility_percentage <= 100),
  calculated_at TIMESTAMP DEFAULT now(),
  
  UNIQUE(user_id_1, user_id_2),
  CHECK (user_id_1 < user_id_2)
);

-- ===== MESSAGES & CHAT =====
CREATE TABLE messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  receiver_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  message_type VARCHAR(50) DEFAULT 'text', -- 'text', 'image', 'voice', 'video'
  content TEXT,
  media_url TEXT,
  
  is_read BOOLEAN DEFAULT false,
  read_at TIMESTAMP,
  
  CHECK (sender_id != receiver_id)
);

-- ===== COUPLES MODE =====
CREATE TABLE couples_mode (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  match_id UUID NOT NULL REFERENCES matches(id) ON DELETE CASCADE UNIQUE,
  
  -- Milestones
  milestones JSONB DEFAULT '{"first_match": null, "first_date": null, "roka": null, "wedding": null}',
  
  -- Shared bucket list
  bucket_list JSONB DEFAULT '[]',
  
  -- Check-in questions
  latest_checkin JSONB,
  latest_checkin_at TIMESTAMP,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== SUBSCRIPTIONS & PAYMENTS =====
CREATE TABLE subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  plan_name VARCHAR(100) NOT NULL, -- 'Gold 1 Month', 'Platinum 3 Months', etc.
  plan_duration_days INT NOT NULL,
  plan_price_inr DECIMAL(10, 2) NOT NULL,
  
  subscription_start TIMESTAMP DEFAULT now(),
  subscription_end TIMESTAMP,
  
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'expired', 'cancelled'
  auto_renew BOOLEAN DEFAULT true,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== WALLET & COINS =====
CREATE TABLE wallets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE UNIQUE,
  
  soul_coins INT DEFAULT 0,
  total_coins_earned INT DEFAULT 0,
  total_coins_spent INT DEFAULT 0,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== COIN PACKS =====
CREATE TABLE coin_packs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  pack_name VARCHAR(100) NOT NULL,
  coins INT NOT NULL,
  price_inr DECIMAL(10, 2) NOT NULL,
  discount_percentage INT DEFAULT 0,
  
  is_active BOOLEAN DEFAULT true,
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== TRANSACTIONS =====
CREATE TABLE transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  transaction_type VARCHAR(50) NOT NULL, -- 'subscription', 'coin_purchase', 'feature_purchase'
  transaction_subtype VARCHAR(100), -- 'Profile Boost', 'Super Like Pack', etc.
  
  amount_inr DECIMAL(10, 2) NOT NULL,
  gst_amount INR DECIMAL(10, 2) DEFAULT 0,
  total_amount_inr DECIMAL(10, 2),
  
  payment_method VARCHAR(50), -- 'razorpay', 'google_play', 'apple_iap', 'wallet'
  razorpay_payment_id VARCHAR(255),
  
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'success', 'failed', 'refunded'
  
  coins_given INT DEFAULT 0,
  subscription_id UUID REFERENCES subscriptions(id),
  
  invoice_number VARCHAR(50) UNIQUE,
  invoice_url TEXT,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== REFERRALS =====
CREATE TABLE referrals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  referrer_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  referred_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  
  referral_code VARCHAR(20) UNIQUE NOT NULL,
  
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'completed'
  referred_user_verified BOOLEAN DEFAULT false,
  
  referrer_reward_coins INT DEFAULT 50,
  referred_reward_coins INT DEFAULT 50,
  referrer_reward_given BOOLEAN DEFAULT false,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== BLOCKS & REPORTS =====
CREATE TABLE blocked_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  blocked_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  UNIQUE(user_id, blocked_user_id),
  CHECK (user_id != blocked_user_id)
);

CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  reporter_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reported_user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  
  reason VARCHAR(100) NOT NULL, -- 'Fake profile', 'Harassment', 'Scammer', 'Inappropriate behavior'
  description TEXT,
  
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'investigating', 'resolved', 'dismissed'
  admin_notes TEXT,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== ADMIN LOGS =====
CREATE TABLE admin_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at TIMESTAMP DEFAULT now(),
  
  admin_id UUID REFERENCES users(id) ON DELETE SET NULL,
  action_type VARCHAR(100) NOT NULL,
  
  target_user_id UUID REFERENCES users(id) ON DELETE SET NULL,
  details JSONB,
  
  updated_at TIMESTAMP DEFAULT now()
);

-- ===== INDEXES FOR PERFORMANCE =====
CREATE INDEX idx_users_city ON users(city);
CREATE INDEX idx_users_gender ON users(gender);
CREATE INDEX idx_users_location ON users(latitude, longitude);
CREATE INDEX idx_likes_user_id ON likes(user_id);
CREATE INDEX idx_likes_liked_user_id ON likes(liked_user_id);
CREATE INDEX idx_matches_user_id_1 ON matches(user_id_1);
CREATE INDEX idx_matches_user_id_2 ON matches(user_id_2);
CREATE INDEX idx_messages_match_id ON messages(match_id);
CREATE INDEX idx_messages_created_at ON messages(created_at DESC);
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX idx_subscriptions_user_id ON subscriptions(user_id);
CREATE INDEX idx_blocked_users ON blocked_users(user_id);

-- ===== ROW LEVEL SECURITY (RLS) =====
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- Users can read their own profile and profiles of matched users
CREATE POLICY "users_read_own_or_matched" ON users
  FOR SELECT USING (
    auth.uid() = id OR
    id IN (
      SELECT user_id_1 FROM matches WHERE user_id_2 = auth.uid()
      UNION
      SELECT user_id_2 FROM matches WHERE user_id_1 = auth.uid()
    ) OR
    id IN (
      SELECT liked_user_id FROM likes WHERE user_id = auth.uid()
      UNION
      SELECT user_id FROM likes WHERE liked_user_id = auth.uid()
    )
  );

-- Users can only update their own profile
CREATE POLICY "users_update_own" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Messages: users can read messages in their matches
CREATE POLICY "messages_read_own_matches" ON messages
  FOR SELECT USING (
    sender_id = auth.uid() OR receiver_id = auth.uid()
  );

-- Messages: users can insert messages only in their matches
CREATE POLICY "messages_insert_own" ON messages
  FOR INSERT WITH CHECK (
    sender_id = auth.uid() AND
    EXISTS (
      SELECT 1 FROM matches WHERE
        (user_id_1 = auth.uid() AND user_id_2 = receiver_id) OR
        (user_id_2 = auth.uid() AND user_id_1 = receiver_id)
    )
  );

-- Wallets: users can only read their own
CREATE POLICY "wallets_read_own" ON wallets
  FOR SELECT USING (user_id = auth.uid());

-- Transactions: users can read their own
CREATE POLICY "transactions_read_own" ON transactions
  FOR SELECT USING (user_id = auth.uid());
