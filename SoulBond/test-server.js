#!/usr/bin/env node

/**
 * SoulBond Local Test Server
 * Runs a simple Express server to test the app locally without needing Supabase
 * Uses mock data for immediate testing
 */

const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { publicSupabaseConfig } = require('./public-config');

// Mock Data Storage
let mockData = {
  users: [
    {
      id: '1',
      name: 'Priya Sharma',
      age: 26,
      gender: 'Female',
      city: 'Bangalore',
      height: '5\'4"',
      education: 'B.Tech (IT)',
      profession: 'Software Engineer',
      income: '12-15 LPA',
      verified: true,
      relationshipIntent: 'Dating to Marry',
      compatibilityScore: 85,
      bio: 'Love travel, coding, yoga. Looking for my soulmate!',
      photos: 4,
      createdAt: new Date()
    },
    {
      id: '2',
      name: 'Rahul Verma',
      age: 28,
      gender: 'Male',
      city: 'Delhi',
      height: '5\'11"',
      education: 'MBA',
      profession: 'Product Manager',
      income: '18-22 LPA',
      verified: true,
      relationshipIntent: 'Looking for Life Partner',
      compatibilityScore: 78,
      bio: 'Adventure seeker, foodie, tech enthusiast. Ready for commitment.',
      photos: 5,
      createdAt: new Date()
    },
    {
      id: '3',
      name: 'Anjali Gupta',
      age: 25,
      gender: 'Female',
      city: 'Mumbai',
      height: '5\'3"',
      education: 'M.Com',
      profession: 'Financial Analyst',
      income: '10-12 LPA',
      verified: true,
      relationshipIntent: 'Dating to Marry',
      compatibilityScore: 82,
      bio: 'Classical dancer, book lover. Seeking genuine connection.',
      photos: 3,
      createdAt: new Date()
    },
    {
      id: '4',
      name: 'Arjun Singh',
      age: 29,
      gender: 'Male',
      city: 'Hyderabad',
      height: '5\'10"',
      education: 'B.Tech (ECE)',
      profession: 'DevOps Engineer',
      income: '16-20 LPA',
      verified: true,
      relationshipIntent: 'Looking for Life Partner',
      compatibilityScore: 88,
      bio: 'Gym enthusiast, movie buff, travel lover. Life partner wanted.',
      photos: 4,
      createdAt: new Date()
    },
    {
      id: '5',
      name: 'Neha Patel',
      age: 27,
      gender: 'Female',
      city: 'Pune',
      height: '5\'5"',
      education: 'B.Pharm',
      profession: 'Pharmacist',
      income: '8-10 LPA',
      verified: true,
      relationshipIntent: 'Marriage Focused - 1-2 years',
      compatibilityScore: 81,
      bio: 'Health conscious, family oriented. Looking for serious commitment.',
      photos: 4,
      createdAt: new Date()
    },
    {
      id: '6',
      name: 'Vikram Reddy',
      age: 30,
      gender: 'Male',
      city: 'Bangalore',
      height: '5\'11"',
      education: 'M.Tech',
      profession: 'ML Engineer',
      income: '25-30 LPA',
      verified: true,
      relationshipIntent: 'Looking for Life Partner',
      compatibilityScore: 79,
      bio: 'AI enthusiast, cricket player, coffee lover. Ready for marriage.',
      photos: 5,
      createdAt: new Date()
    },
    {
      id: '7',
      name: 'Divya Nair',
      age: 24,
      gender: 'Female',
      city: 'Kochi',
      height: '5\'2"',
      education: 'B.A (English)',
      profession: 'Content Writer',
      income: '6-8 LPA',
      verified: true,
      relationshipIntent: 'Dating to Marry',
      compatibilityScore: 76,
      bio: 'Bookworm, travel blogger, art lover. Seeking true love.',
      photos: 4,
      createdAt: new Date()
    }
  ],
  messages: [
    { id: '1', fromId: '1', toId: '2', text: 'Hey! Love your profile!', timestamp: new Date(), read: true },
    { id: '2', fromId: '2', toId: '1', text: 'Thanks! You too!', timestamp: new Date(), read: false }
  ],
  transactions: [
    { id: '1', userId: '1', type: 'subscription', amount: 1199, gst: 215.82, plan: '3 months', date: new Date() },
    { id: '2', userId: '2', type: 'coins', amount: 499, gst: 89.82, coins: 500, date: new Date() },
    { id: '3', userId: '3', type: 'feature', amount: 99, gst: 17.82, feature: 'Profile Boost', date: new Date() }
  ],
  subscriptions: [
    { id: '1', userId: '1', plan: '3 months', active: true, expiresAt: new Date(Date.now() + 90*24*60*60*1000) },
    { id: '2', userId: '2', plan: '1 month', active: true, expiresAt: new Date(Date.now() + 30*24*60*60*1000) }
  ]
};

const PORT = Number(process.env.PORT || 3000);

function localSupabaseConfig() {
  const contents = fs.readFileSync(path.join(__dirname, '.env.local'), 'utf8');
  const values = {};
  for (const line of contents.split(/\r?\n/)) {
    const match = line.match(/^\s*(EXPO_PUBLIC_SUPABASE_URL|EXPO_PUBLIC_SUPABASE_ANON_KEY)\s*=\s*(.*?)\s*$/);
    if (match) values[match[1]] = match[2].replace(/^(['"])(.*)\1$/, '$2');
  }
  return publicSupabaseConfig(values);
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const pathname = parsedUrl.pathname;
  const query = parsedUrl.query;

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  // API Routes
  if (pathname === '/api/public-config') {
    try {
      const config = localSupabaseConfig();
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify(config));
    } catch (error) {
      console.error('Public configuration error:', error.message);
      res.writeHead(503, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(JSON.stringify({ error: 'Supabase configuration is unavailable. Check the server logs.' }));
    }
  }
  else if (pathname === '/api/admin-delete-user') {
    let body = '';
    let oversized = false;
    req.on('data', chunk => {
      if (body.length + chunk.length > 4096) oversized = true;
      else if (!oversized) body += chunk;
    });
    req.on('end', async () => {
      res.status = code => { res.statusCode = code; return res; };
      res.json = value => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(value)); };
      if (oversized) return res.status(413).json({ error: 'Request too large.' });
      try {
        req.body = body ? JSON.parse(body) : {};
      } catch (error) {
        return res.status(400).json({ error: 'Invalid JSON.' });
      }
      try {
        await require('./api/admin-delete-user')(req, res);
      } catch (error) {
        console.error('Admin endpoint error:', error.message);
        if (!res.headersSent) res.status(500).json({ error: 'Admin endpoint failed. Check server logs.' });
      }
    });
  }
  else if (pathname === '/web-dashboard.js' || pathname === '/web-dashboard.css' || pathname === '/admin-portal.js' || pathname === '/admin-portal.css' || pathname === '/supabase.js') {
    const files = {
      '/web-dashboard.js': ['web-dashboard.js', 'application/javascript'],
      '/web-dashboard.css': ['web-dashboard.css', 'text/css'],
      '/admin-portal.js': ['admin-portal.js', 'application/javascript'],
      '/admin-portal.css': ['admin-portal.css', 'text/css'],
      '/supabase.js': [path.join('node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'), 'application/javascript'],
    };
    const [file, type] = files[pathname];
    fs.readFile(path.join(__dirname, file), (error, data) => {
      if (error) {
        console.error('Static file error:', error.message);
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('File not found');
      } else {
        res.writeHead(200, { 'Content-Type': type });
        res.end(data);
      }
    });
  }
  else if (pathname === '/api/users') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: mockData.users,
      count: mockData.users.length,
      message: '7 test users loaded'
    }));
  }
  else if (pathname.startsWith('/api/users/')) {
    const userId = pathname.split('/')[3];
    const user = mockData.users.find(u => u.id === userId);
    res.writeHead(user ? 200 : 404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: !!user,
      data: user || null,
      message: user ? 'User found' : 'User not found'
    }));
  }
  else if (pathname === '/api/messages') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: mockData.messages,
      count: mockData.messages.length
    }));
  }
  else if (pathname === '/api/transactions') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: mockData.transactions,
      totalRevenue: mockData.transactions.reduce((sum, t) => sum + t.amount, 0),
      totalGST: mockData.transactions.reduce((sum, t) => sum + t.gst, 0)
    }));
  }
  else if (pathname === '/api/subscriptions') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: mockData.subscriptions,
      activeCount: mockData.subscriptions.filter(s => s.active).length
    }));
  }
  else if (pathname === '/api/auth/login') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      token: 'mock_jwt_token_' + Date.now(),
      user: mockData.users[0],
      message: 'Mock login successful'
    }));
  }
  else if (pathname === '/api/matches') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      data: [
        { id: '1', user1Id: '1', user2Id: '2', compatibilityScore: 82, matchedAt: new Date() },
        { id: '2', user1Id: '1', user2Id: '4', compatibilityScore: 85, matchedAt: new Date() }
      ]
    }));
  }
  else if (pathname === '/api/admin/dashboard') {
    const totalRevenue = mockData.transactions.reduce((sum, t) => sum + t.amount, 0);
    const totalGST = mockData.transactions.reduce((sum, t) => sum + t.gst, 0);
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      kpis: {
        totalUsers: mockData.users.length,
        activeSubscriptions: mockData.subscriptions.filter(s => s.active).length,
        totalRevenue: totalRevenue,
        totalGST: totalGST,
        netRevenue: totalRevenue - totalGST,
        totalTransactions: mockData.transactions.length
      },
      transactions: mockData.transactions,
      message: 'Admin dashboard data'
    }));
  }
  else if (pathname === '/' || pathname === '/admin') {
    // Serve the comprehensive app
    fs.readFile(path.join(__dirname, 'COMPREHENSIVE_APP.html'), 'utf8', (err, data) => {
      if (err) {
        res.writeHead(404, { 'Content-Type': 'text/plain' });
        res.end('Not Found');
      } else {
        res.writeHead(200, { 'Content-Type': 'text/html' });
        res.end(data);
      }
    });
  }
  else if (pathname === '/api/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: true,
      status: 'running',
      version: '1.0.0',
      uptime: process.uptime(),
      message: 'SoulBond test server is running'
    }));
  }
  else {
    res.writeHead(404, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({
      success: false,
      message: 'Endpoint not found'
    }));
  }
});

server.listen(PORT, () => {
  console.log(`
╔════════════════════════════════════════════════════════════╗
║                  🎉 SOULBOND TEST SERVER 🎉                 ║
║                     Running on Port ${PORT}                        ║
╚════════════════════════════════════════════════════════════╝

🌐 Web Interface: http://localhost:${PORT}/
💬 API Base URL: http://localhost:${PORT}/api

📊 Available API Endpoints:
   GET  /api/users                    - Get all 7 test users
   GET  /api/users/:id                - Get user by ID
   GET  /api/messages                 - Get all messages
   GET  /api/transactions             - Get all transactions
   GET  /api/subscriptions            - Get subscriptions
   GET  /api/matches                  - Get all matches
   POST /api/auth/login               - Mock login
   GET  /api/admin/dashboard          - Admin dashboard data
   GET  /api/health                   - Server health check

📋 Test Users Available:
   1. Priya Sharma (26F, Bangalore) - 85% compatibility
   2. Rahul Verma (28M, Delhi) - 78% compatibility
   3. Anjali Gupta (25F, Mumbai) - 82% compatibility
   4. Arjun Singh (29M, Hyderabad) - 88% compatibility
   5. Neha Patel (27F, Pune) - 81% compatibility
   6. Vikram Reddy (30M, Bangalore) - 79% compatibility
   7. Divya Nair (24F, Kochi) - 76% compatibility

💳 Sample Transactions Loaded:
   - Premium subscription (3 months): ₹1,199 + ₹215.82 GST
   - Coin purchase (500 coins): ₹499 + ₹89.82 GST
   - Feature boost: ₹99 + ₹17.82 GST

🛑 Press Ctrl+C to stop the server
  `);
});

process.on('SIGINT', () => {
  console.log('\n\n✨ SoulBond test server stopped. Thank you for testing!\n');
  process.exit(0);
});
