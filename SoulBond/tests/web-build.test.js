const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { publicSupabaseConfig } = require('../public-config');
const handler = require('../api/public-config');

const root = path.join(__dirname, '..');

test('web build includes the dashboard and its browser assets', () => {
  for (const [source, built] of [
    ['COMPREHENSIVE_APP.html', 'index.html'],
    ['web-dashboard.js', 'web-dashboard.js'],
    ['web-dashboard.css', 'web-dashboard.css'],
    ['admin-portal.js', 'admin-portal.js'],
    ['admin-portal.css', 'admin-portal.css'],
    [path.join('node_modules', '@supabase', 'supabase-js', 'dist', 'umd', 'supabase.js'), 'supabase.js']
  ]) {
    assert.deepEqual(fs.readFileSync(path.join(root, 'dist', built)), fs.readFileSync(path.join(root, source)));
  }
});

test('public config accepts public keys and refuses privileged keys', () => {
  const url = 'https://example.supabase.co';
  const values = { EXPO_PUBLIC_SUPABASE_URL: url, EXPO_PUBLIC_SUPABASE_ANON_KEY: 'sb_publishable_test' };
  assert.deepEqual(publicSupabaseConfig(values), { url, key: 'sb_publishable_test' });
  const token = role => `header.${Buffer.from(JSON.stringify({ role })).toString('base64url')}.signature`;
  values.EXPO_PUBLIC_SUPABASE_ANON_KEY = token('anon');
  assert.equal(publicSupabaseConfig(values).key, token('anon'));
  for (const key of [token('service_role'), 'sb_secret_test', '']) {
    values.EXPO_PUBLIC_SUPABASE_ANON_KEY = key;
    assert.throws(() => publicSupabaseConfig(values));
  }
});

test('deployed configuration endpoint returns no-store public config and reports missing config', () => {
  const previousUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const previousKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
  const response = () => ({
    headers: {},
    setHeader(name, value) { this.headers[name] = value; },
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  });
  try {
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'sb_publishable_test';
    const success = response();
    handler({ method: 'GET' }, success);
    assert.equal(success.code, 200);
    assert.equal(success.headers['Cache-Control'], 'no-store');
    assert.equal(success.body.key, 'sb_publishable_test');
    delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    const failure = response();
    handler({ method: 'GET' }, failure);
    assert.equal(failure.code, 503);
    assert.ok(failure.body.error);
    const invalidMethod = response();
    handler({ method: 'POST' }, invalidMethod);
    assert.equal(invalidMethod.code, 405);
  } finally {
    if (previousUrl === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_URL;
    else process.env.EXPO_PUBLIC_SUPABASE_URL = previousUrl;
    if (previousKey === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY;
    else process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = previousKey;
  }
});

test('SPA rewrite excludes the config endpoint and browser assets', () => {
  const config = require('../vercel.json');
  const route = config.rewrites[0].source;
  const pattern = new RegExp('^/' + route.slice('/:path('.length, -1) + '$');
  assert.ok(pattern.test('/profile/settings'));
  assert.ok(pattern.test('/admin'));
  for (const url of ['/api/public-config', '/api/admin-delete-user', '/admin-portal.js', '/admin-portal.css', '/web-dashboard.js', '/web-dashboard.css', '/supabase.js']) {
    assert.equal(pattern.test(url), false);
  }
});
