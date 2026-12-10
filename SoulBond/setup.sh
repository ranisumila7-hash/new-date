#!/bin/bash

# SoulBond Project Quick Setup Script

echo "🚀 SoulBond - Dating App Setup"
echo "=============================="
echo ""

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 16+ first."
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Check if npm is installed
if ! command -v npm &> /dev/null; then
    echo "❌ npm is not installed."
    exit 1
fi

echo "✅ npm $(npm -v) detected"

# Install dependencies
echo ""
echo "📦 Installing dependencies..."
npm install

# Create .env.local if it doesn't exist
if [ ! -f ".env.local" ]; then
    echo ""
    echo "📝 Creating .env.local file..."
    cp .env.example .env.local
    echo "✅ .env.local created. Please update with your credentials:"
    echo "   - EXPO_PUBLIC_SUPABASE_URL"
    echo "   - EXPO_PUBLIC_SUPABASE_ANON_KEY"
    echo "   - EXPO_PUBLIC_RAZORPAY_KEY_ID"
fi

echo ""
echo "✅ Setup complete!"
echo ""
echo "Next steps:"
echo "1. Update .env.local with your Supabase and Razorpay credentials"
echo "2. Run: npm start"
echo "3. Open Expo Go on your phone or use emulator"
echo ""
echo "📚 Documentation:"
echo "   - README.md - Full feature overview"
echo "   - IMPLEMENTATION_GUIDE.md - Setup instructions"
echo ""
echo "🎉 Good luck with SoulBond!"
