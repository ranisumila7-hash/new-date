const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'web-dashboard.js'), 'utf8');
const html = fs.readFileSync(path.join(root, 'COMPREHENSIVE_APP.html'), 'utf8');

function harness() {
  const elements = new Map();
  const all = [];
  const storage = new Map();
  const calls = { signups: [], signouts: 0, filters: [], discovery: [], activity: 0, uploads: [], inserts: [], photos: [], qualities: [], swipes: [], locations: [], geolocation: 0, passwordUpdates: [] };
  const me = { id: 'me', name: 'Test User', age: 30, gender: 'Man', interested_in: 'Everyone', bio: 'Hello', photo_path: 'me/photo' };
  const other = { id: 'other', name: 'Other User', age: 28, gender: 'Woman', interested_in: 'Everyone', bio: 'Hi', photo_path: 'other/photo' };
  const match = { id: 'match', user_1: 'me', user_2: 'other' };

  class Element {
    constructor(id = '') {
      this.id = id;
      this.value = '';
      this.dataset = {};
      this.hidden = false;
      this.disabled = false;
      this.required = false;
      this.children = [];
      this.listeners = {};
      this.classList = { toggle() {}, add() {}, remove() {} };
      all.push(this);
    }
    addEventListener(name, fn) { (this.listeners[name] ||= []).push(fn); }
    setAttribute(name, value) { this[name] = value; }
    removeAttribute(name) { delete this[name]; }
    async emit(name) {
      for (const fn of this.listeners[name] || []) await fn({ preventDefault() {}, currentTarget: this });
    }
    append(...items) { this.children.push(...items); }
    replaceChildren(...items) { this.children = items; }
    querySelector(selector) {
      if (selector === 'button') return button;
      if (selector === '.setup-shell') return element('setup-shell');
      return null;
    }
    reset() {}
    showModal() { this.open = true; }
    close() { this.open = false; }
    set src(value) { this._src = value; }
    get src() { return this._src; }
  }
  const element = id => {
    if (!elements.has(id)) elements.set(id, new Element(id));
    return elements.get(id);
  };
  const button = new Element('generic-button');
  const switches = Array.from({ length: 4 }, () => new Element());
  const keyed = [...html.matchAll(/data-i18n="([^"]+)"/g)].map(match => {
    const item = new Element();
    item.dataset.i18n = match[1];
    return item;
  });
  const placeholders = [...html.matchAll(/data-i18n-placeholder="([^"]+)"/g)].map(match => {
    const item = new Element();
    item.dataset.i18nPlaceholder = match[1];
    return item;
  });
  const tabs = new Map(['discover', 'matches', 'likes', 'profile'].map(name => [name, new Element()]));
  const choices = new Map();
  for (const match of html.matchAll(/<input type="(?:radio|checkbox)" name="(profile-vibe|filter-gender|filter-intention|filter-vibe)" value="([^"]+)"( checked)?>/g)) {
    const item = new Element();
    item.value = match[2];
    item.checked = Boolean(match[3]);
    if (!choices.has(match[1])) choices.set(match[1], []);
    choices.get(match[1]).push(item);
  }
  const document = {
    documentElement: { dataset: {} },
    body: new Element(),
    getElementById: element,
    querySelectorAll(selector) {
      const choice = selector.match(/^input\[name="([^"]+)"\]$/);
      if (choice) return choices.get(choice[1]) || [];
      if (selector === '.language-switch') return switches;
      if (selector === '[data-i18n]') return all.filter(item => item.dataset.i18n);
      if (selector === '[data-i18n-placeholder]') return placeholders;
      if (selector === '[data-i18n-aria-label]') return all.filter(item => item.dataset.i18nAriaLabel);
      if (selector === '[data-i18n-title]') return all.filter(item => item.dataset.i18nTitle);
      if (selector === '.match-avatar[data-match-name]') return all.filter(item => item.dataset.matchName);
      if (selector === '[data-like-preview-name]') return all.filter(item => item.dataset.likePreviewName);
      if (selector === '[data-like-back-name]') return all.filter(item => item.dataset.likeBackName);
      if (selector === '[data-distance-km]') return all.filter(item => item.dataset.distanceKm);
      return [];
    },
    querySelector(selector) { return tabs.get(selector.match(/data-tab="([^"]+)"/)?.[1]); },
    createElement(tag) {
      const item = new Element();
      if (tag === 'canvas') {
        item.getContext = () => ({ fillRect() {}, drawImage() {} });
        item.toBlob = (callback, type, quality) => {
          calls.qualities.push(quality);
          callback({ size: calls.qualities.length < 4 ? 300001 : 299999, type });
        };
      }
      return item;
    },
    createTextNode(value) { return { textContent: value }; }
  };

  class Query {
    constructor(table) { this.table = table; this.filters = {}; }
    select() { return this; }
    eq(key, value) { this.filters[key] = value; return this; }
    neq(key, value) { this.filters[key] = value; return this; }
    in(key, value) { this.filters[key] = value; return this; }
    gte(key, value) { this.filters['min_' + key] = value; calls.filters.push(['min', value]); return this; }
    lte(key, value) { this.filters['max_' + key] = value; calls.filters.push(['max', value]); return this; }
    order() { return this; }
    maybeSingle() { return Promise.resolve(this.table === 'sb_locations' ? { data: db.locationRow, error: db.locationError } : { data: me, error: null }); }
    upsert(profile) {
      if (this.table === 'sb_locations') { calls.locations.push(['upsert', profile]); db.locationRow = profile; }
      else Object.assign(me, profile);
      return this;
    }
    delete() { this.deleting = true; return this; }
    single() { return Promise.resolve({ data: me, error: null }); }
    insert(value) { calls.inserts.push([this.table, value]); return Promise.resolve({ error: this.table === 'sb_account_requests' ? db.accountRequestError : null }); }
    then(resolve, reject) {
      let data = [];
      if (this.table === 'sb_profiles') {
        data = this.filters.id instanceof Array ? [other] : db.discoveryProfiles.filter(p => p.age >= this.filters.min_age && p.age <= this.filters.max_age);
      }
      if (this.table === 'sb_matches') data = [match];
      if (this.table === 'sb_swipes' && this.filters.target_id === 'me') data = db.incomingLikes;
      if (this.table === 'sb_locations' && this.deleting) { calls.locations.push(['delete', this.filters.user_id]); db.locationRow = null; }
      return Promise.resolve({ data, error: null }).then(resolve, reject);
    }
  }
  const db = {
    auth: {
      onAuthStateChange() {},
      getSession: async () => ({ data: { session: null }, error: null }),
      signInWithPassword: async () => ({ data: { user: { id: 'me' } }, error: null }),
      signOut: async () => { calls.signouts++; return { error: null }; },
      updateUser: async data => { calls.passwordUpdates.push(data); return { error: db.passwordError }; },
      signUp: async data => { calls.signups.push(data); return { data: { session: null }, error: null }; }
    },
    locationRow: null, locationError: null, accountRequestError: null, passwordError: null, incomingLikes: [], nearbyError: null, discoveryProfiles: [other], nearbyProfiles: [{ ...other, distance_km: 20 }],
    from: table => new Query(table),
    storage: { from: () => ({
      createSignedUrl: async (name, ttl) => { calls.photos.push([name, ttl]); return { data: { signedUrl: 'https://example.invalid/photo' }, error: null }; },
      upload: async (name, blob, options) => { calls.uploads.push([name, blob.size, options.contentType]); return { error: null }; },
      remove: async () => ({ error: null })
    }) },
    channel: () => ({ on() { return this; }, subscribe() { return this; } }),
    removeChannel: async () => {},
    rpc: async (name, args) => {
      if (name === 'sb_record_activity') { calls.activity++; return { data: null, error: null }; }
      if (name === 'sb_discover_filtered') {
        calls.discovery.push(args);
        calls.filters.push(['min', args.min_age], ['max', args.max_age]);
        if (args.priority_km !== null) calls.locations.push(['discover', args]);
        const profiles = args.priority_km !== null ? db.nearbyProfiles : db.discoveryProfiles;
        const data = profiles.filter(p => p.age >= args.min_age && p.age <= args.max_age
          && (args.show_gender === 'Everyone' || p.gender === args.show_gender)
          && (args.intention === 'Any' || p.looking_for === args.intention)
          && (!args.selected_vibes.length || args.selected_vibes.some(v => (p.vibes || []).includes(v)))
          && (!args.verified_only || p.verified) && (!args.active_only || p.active));
        return { data, error: db.nearbyError };
      }
      calls.swipes.push([name, args]); return { data: false, error: null };
    }
  };
  class Image {
    constructor() { this.naturalWidth = 1000; this.naturalHeight = 1000; }
    set src(value) { this._src = value; queueMicrotask(() => this.onload()); }
  }
  const context = {
    document, console, Image, setTimeout, clearTimeout, navigator: { geolocation: { getCurrentPosition(resolve) { calls.geolocation++; resolve({ coords: { latitude: 24.861234, longitude: 67.012345 } }); } } }, crypto: { randomUUID: () => 'new-photo' },
    URL: { createObjectURL: () => 'blob:test', revokeObjectURL() {} },
    location: { hash: '', origin: 'http://localhost:3001' },
    localStorage: { getItem: key => storage.get(key) || null, setItem: (key, value) => storage.set(key, value) },
    fetch: async () => ({ ok: true, json: async () => ({ url: 'https://example.invalid', key: 'public' }) }),
    supabase: { createClient: () => db }, switchPage() {}, openAuth() {}, showAuthPanel() {}
  };
  context.window = context;
  vm.createContext(context);
  vm.runInContext(source.replace('const languages =', 'globalThis.testTranslations = translations; const languages ='), context);
  element('age-min').value = '18';
  element('age-max').value = '45';
  element('distance-max').value = '50';
  return { context, element, switches, keyed, calls, storage, db, tabs, choices, me };
}

test('all marked UI translations exist in three languages and Urdu switches direction', async () => {
  const h = harness();
  const translations = h.context.testTranslations;
  const keys = [...html.matchAll(/data-i18n(?:-placeholder)?="([^"]+)"/g)].map(match => match[1]);
  for (const key of keys) {
    assert.equal(translations[key]?.length, 3, `missing translations for ${key}`);
    for (const text of translations[key]) assert.ok(text);
  }
  h.switches[0].value = 'ur';
  await h.switches[0].emit('change');
  assert.equal(h.context.document.documentElement.dir, 'rtl');
  assert.equal(h.context.document.documentElement.lang, 'ur');
  assert.equal(h.storage.get('soulbond-language'), 'ur');
  assert.ok(h.switches.every(item => item.value === 'ur'));
});

test('signup supports optional phone and validates international phone boundaries', async () => {
  const h = harness();
  h.element('signup-name').value = 'Test';
  h.element('signup-email').value = 'test@example.invalid';
  h.element('signup-password').value = 'password123';
  await h.context.createAccount();
  assert.equal(h.calls.signups[0].options.data.mobile, null);
  h.element('signup-password').value = 'password123';
  h.element('signup-mobile').value = '123456';
  await h.context.createAccount();
  assert.equal(h.calls.signups.length, 1);
  h.element('signup-country-code').value = '+44';
  await h.context.createAccount();
  assert.equal(h.calls.signups[1].options.data.mobile, '+44123456');
  h.element('signup-password').value = 'password123';
  h.element('signup-mobile').value = '12345';
  await h.context.createAccount();
  assert.equal(h.calls.signups.length, 2);
  h.element('signup-mobile').value = '123456789012345';
  await h.context.createAccount();
  assert.equal(h.calls.signups.length, 3);
  h.element('signup-password').value = 'password123';
  h.element('signup-mobile').value = '1234567890123456';
  await h.context.createAccount();
  assert.equal(h.calls.signups.length, 3);
  h.element('signup-mobile').value = '123456';
  h.element('signup-country-code').value = 'other';
  h.element('signup-other-code').value = '+358';
  await h.element('signup-country-code').emit('change');
  assert.equal(h.element('signup-other-code').hidden, false);
  await h.context.createAccount();
  assert.equal(h.calls.signups[3].options.data.mobile, '+358123456');
});

test('a suspended member is signed out rather than entering the dashboard', async () => {
  const h = harness();
  h.me.is_banned = true;
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.equal(h.calls.signouts, 1);
  assert.match(h.element('signin-status').textContent, /suspended/i);
  assert.equal(h.calls.discovery.length, 0);
});

test('password changes require matching valid passwords and report Supabase errors', async () => {
  const h = harness();
  h.element('change-password').value = 'password123';
  h.element('confirm-password').value = 'different123';
  await h.element('change-password-form').emit('submit');
  assert.equal(h.calls.passwordUpdates.length, 0);
  assert.match(h.element('change-password-status').textContent, /match/i);
  h.element('confirm-password').value = 'password123';
  h.db.passwordError = new Error('Password update rejected');
  await h.element('change-password-form').emit('submit');
  assert.match(h.element('change-password-status').textContent, /rejected/i);
  h.db.passwordError = null;
  await h.element('change-password-form').emit('submit');
  assert.equal(h.calls.passwordUpdates.length, 2);
  assert.equal(h.element('change-password').value, '');
  assert.equal(h.element('confirm-password').value, '');
  assert.match(h.element('change-password-status').textContent, /updated/i);
});

test('verification and deletion requests are explicit and deletion requires confirmation', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.element('verification-request').emit('click');
  assert.equal(h.calls.inserts[0][1].kind, 'verification');
  await h.element('delete-account').emit('click');
  assert.equal(h.element('delete-account-dialog').open, true);
  assert.equal(h.calls.inserts.length, 1);
  await h.element('delete-account-cancel').emit('click');
  assert.equal(h.calls.inserts.length, 1);
  await h.element('delete-account').emit('click');
  await h.element('delete-account-confirm').emit('click');
  assert.equal(h.calls.inserts[1][1].kind, 'deletion');
  assert.equal(h.element('delete-account-dialog').open, false);
  assert.match(h.element('delete-account-status').textContent, /review/i);
  h.db.accountRequestError = { code: '23505', message: 'duplicate' };
  await h.element('verification-request').emit('click');
  assert.match(h.element('verification-status').textContent, /already/i);
  h.db.accountRequestError = new Error('table unavailable');
  await h.element('delete-account').emit('click');
  await h.element('delete-account-confirm').emit('click');
  assert.equal(h.element('delete-account-dialog').open, true);
  assert.match(h.element('delete-account-dialog-status').textContent, /unavailable/i);
});

test('age filter narrows discovery and rejects inverted ranges', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.element('open-filters').emit('click');
  assert.equal(h.element('filter-dialog').open, true);
  assert.equal(h.element('distance-max').disabled, true);
  assert.equal(h.element('age-max').value, 45);
  h.element('age-min').value = '25';
  h.element('age-max').value = '35';
  await h.element('age-filter').emit('submit');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(h.calls.filters.slice(-2), [['min', 25], ['max', 35]]);
  h.element('age-min').value = '40';
  await h.element('open-filters').emit('click');
  h.element('age-min').value = '40';
  h.element('age-max').value = '35';
  await h.element('age-filter').emit('submit');
  assert.match(h.element('filter-status').textContent, /age range/i);
  h.element('age-min').value = '18';
  h.element('age-max').value = '81';
  await h.element('age-filter').emit('submit');
  assert.match(h.element('filter-status').textContent, /18 to 80/i);
});

test('theme persists and discovery buttons preserve real swipe behavior', async () => {
  const h = harness();
  await h.element('theme-toggle').emit('click');
  assert.equal(h.context.document.documentElement.dataset.theme, 'dark');
  assert.equal(h.storage.get('soulbond-theme'), 'dark');
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  const card = h.element('discovery-card').children[0];
  const actions = card.children[1].children;
  assert.deepEqual(actions.map(action => action.disabled), [true, false, true, false]);
  assert.equal(actions[0]['aria-label'], 'Rewind');
  assert.equal(actions[2]['aria-label'], 'Super Like');
  actions[3].onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.calls.swipes[0][0], 'sb_record_swipe');
  assert.equal(h.calls.swipes[0][1].target, 'other');
  assert.equal(h.calls.swipes[0][1].is_like, true);
});

test('bottom navigation marks the currently selected destination', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.equal(h.tabs.get('discover')['aria-current'], 'page');
  await h.context.dashboardTab('profile');
  assert.equal(h.tabs.get('profile')['aria-current'], 'page');
  assert.equal(h.tabs.get('discover')['aria-current'], undefined);
  assert.equal(h.element('dash-profile').hidden, false);
  assert.equal(h.element('dash-discover').hidden, true);
});

test('profile photo upload is compressed and sent as an image below 300 KB', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.element('edit-profile').emit('click');
  h.element('profile-name').value = 'Test User';
  h.element('profile-bio').value = 'Hello';
  h.element('profile-age').value = '30';
  h.element('profile-gender').value = 'Man';
  h.element('profile-interest').value = 'Everyone';
  h.element('profile-photo').files = [{ type: 'image/png', size: 4000000 }];
  await h.element('profile-form').emit('submit');
  assert.equal(h.calls.uploads.length, 1);
  assert.equal(h.calls.qualities.length, 4);
  assert.ok(h.calls.uploads[0][1] <= 300000);
  assert.equal(h.calls.uploads[0][2], 'image/jpeg');
});

test('real matches appear in the photo rail and open the correct conversation', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.context.dashboardTab('matches');
  const avatars = h.element('match-rail').children;
  assert.equal(avatars.length, 1);
  assert.equal(avatars[0]['aria-label'], 'Chat: Other User');
  assert.equal(h.element('match-rail-section').hidden, false);
  h.switches[0].value = 'ur';
  await h.switches[0].emit('change');
  assert.equal(avatars[0]['aria-label'], 'چیٹ: Other User');
  avatars[0].onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.element('conversation-title').textContent, 'Other User');
  assert.equal(h.element('chat-panel').hidden, false);
  assert.equal(h.element('matches-overview').hidden, true);
});

test('report and block send the current matched user to the correct tables', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.context.dashboardTab('matches');
  h.element('matches-list').children[0].children[2].onclick();
  await new Promise(resolve => setImmediate(resolve));
  await h.element('report-user').emit('click');
  h.element('report-reason').value = 'Concern';
  await h.element('safety-form').emit('submit');
  assert.equal(h.calls.inserts[0][0], 'sb_reports');
  assert.equal(h.calls.inserts[0][1].reported_id, 'other');
  await h.element('block-user').emit('click');
  await h.element('safety-form').emit('submit');
  assert.equal(h.calls.inserts[1][0], 'sb_blocks');
  assert.equal(h.calls.inserts[1][1].blocked_id, 'other');
});

test('authentication screen offers email without the Google button or divider', () => {
  assert.doesNotMatch(html, /id="google-signin"|class="auth-divider"/);
  assert.match(html, /id="signin-identity"/);
  assert.match(html, /id="signup-email"/);
  assert.match(html, /id="signin-password"/);
  assert.match(html, /id="signup-password"/);
});

test('obsolete demo admin login and subscription pages are not present', () => {
  assert.doesNotMatch(html, /id="admin-panel"|function adminLogin|admin@123|id="payment-modal"|function selectPlan/);
});

test('Likes cards preview a real profile and like back through the swipe RPC', async () => {
  const h = harness();
  h.db.incomingLikes = [{ user_id: 'other' }];
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.context.dashboardTab('likes');
  const card = h.element('likes-list').children[0];
  assert.equal(card.className, 'like-card');
  assert.equal(card.children[0]['aria-label'], 'View profile: Other User');
  card.children[0].onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.element('like-preview').open, true);
  assert.equal(h.element('like-preview-name').textContent, 'Other User, 28');
  assert.equal(h.element('like-preview-bio').textContent, 'Hi');
  assert.equal(h.element('like-preview-photo').src, 'https://example.invalid/photo');
  h.switches[0].value = 'ur';
  await h.switches[0].emit('change');
  assert.match(card.children[1]['aria-label'], /Other User/);
  assert.notEqual(card.children[1]['aria-label'], 'Like back: Other User');
  h.element('like-preview-back').onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.element('like-preview').open, false);
  assert.equal(h.calls.swipes[0][1].target, 'other');
  assert.equal(h.calls.swipes[0][1].is_like, true);
});

test('nearby discovery requires consent, rounds coordinates and can be removed', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.equal(h.calls.geolocation, 0);
  await h.element('location-enable').emit('click');
  assert.equal(h.calls.geolocation, 0);
  assert.match(h.element('location-status').textContent, /country/i);
  h.element('location-country').value = 'PK';
  await h.element('location-enable').emit('click');
  assert.equal(h.calls.geolocation, 1);
  const saved = h.calls.locations[0][1];
  assert.equal(saved.latitude, 24.9);
  assert.equal(saved.longitude, 67);
  assert.equal(saved.country_code, 'PK');
  await h.context.dashboardTab('discover');
  assert.equal(h.calls.locations[1][0], 'discover');
  assert.equal(h.calls.locations[1][1].min_age, 18);
  const tags = h.element('discovery-card').children[0].children[0].children[1].children[2];
  assert.match(tags.children[1].textContent, /20 km/);
  h.switches[0].value = 'ur';
  await h.switches[0].emit('change');
  assert.match(tags.children[1].textContent, /20.*کلومیٹر/);
  await h.element('location-disable').emit('click');
  assert.equal(h.calls.locations[2][0], 'delete');
  await h.context.dashboardTab('discover');
  assert.equal(h.calls.locations.length, 3);
});

test('saved location works across sessions and discovery errors are shown', async () => {
  const h = harness();
  h.db.locationRow = { country_code: 'GB' };
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.equal(h.element('location-country').value, 'GB');
  assert.equal(h.calls.locations[0][0], 'discover');
  assert.equal(h.calls.locations[0][1].priority_km, 50);
  await h.element('open-filters').emit('click');
  assert.equal(h.element('distance-max').disabled, false);
  h.element('distance-max').value = '120';
  await h.element('distance-max').emit('input');
  assert.equal(h.element('distance-value').textContent, '120 km');
  await h.element('age-filter').emit('submit');
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.calls.locations[1][1].priority_km, 120);
  h.db.nearbyError = new Error('Nearby migration missing');
  await h.context.dashboardTab('discover');
  assert.match(h.element('discovery-card').children[0].children[0].textContent, /migration missing/);
  assert.equal(h.element('discovery-card').children[0].children[1].textContent, 'Try again');
});

test('discovery setup errors are not hidden by a missing location table', async () => {
  const h = harness();
  h.db.locationError = new Error('location table missing');
  h.db.nearbyError = Object.assign(new Error('function not found'), { code: 'PGRST202' });
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.match(h.element('location-status').textContent, /table missing/);
  assert.equal(h.element('dashboard-status').textContent, '');
  assert.match(h.element('discovery-card').children[0].children[0].textContent, /SQL migrations/);
  h.db.nearbyError = null;
  await h.element('discovery-card').children[0].children[1].onclick();
  assert.equal(h.element('discovery-card').children[0].className, 'discovery-card');
});

test('a stalled discovery request offers a retry instead of loading forever', async () => {
  const h = harness();
  const originalRpc = h.db.rpc;
  h.db.rpc = (name, args) => name === 'sb_discover_filtered' ? new Promise(() => {}) : originalRpc(name, args);
  let timeout;
  h.context.setTimeout = fn => { timeout = fn; return 1; };
  h.context.clearTimeout = () => {};
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  const signingIn = h.context.signIn();
  for (let i = 0; i < 10 && !timeout; i++) await new Promise(resolve => setImmediate(resolve));
  assert.ok(timeout);
  timeout();
  await signingIn;
  assert.match(h.element('discovery-card').children[0].children[0].textContent, /timed out/);
  assert.equal(h.element('discovery-card').children[0].children[1].textContent, 'Try again');
});

test('empty discovery shows the member avatar and opens filters to expand search', async () => {
  const h = harness();
  h.db.discoveryProfiles = [];
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  const empty = h.element('discovery-card').children[0];
  assert.equal(empty.className, 'discovery-empty');
  assert.equal(empty.children[0].children[0].src, 'https://example.invalid/photo');
  assert.match(empty.children[1].textContent, /No more profiles/);
  empty.children[3].onclick();
  assert.equal(h.element('filter-dialog').open, true);
  h.element('age-max').value = '80';
  await h.element('age-filter').emit('submit');
  await new Promise(resolve => setImmediate(resolve));
  assert.deepEqual(h.calls.filters.slice(-2), [['min', 18], ['max', 80]]);
});

test('strict filters apply together and Relax filters restores the feed', async () => {
  const h = harness();
  h.db.discoveryProfiles = [{ id: 'other', name: 'Other User', age: 28, gender: 'Woman', interested_in: 'Everyone', bio: 'Hi', photo_path: 'other/photo', looking_for: 'Marriage', vibes: ['Coffee'], verified: true, active: true }];
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.element('open-filters').emit('click');
  for (const item of h.choices.get('filter-gender')) item.checked = item.value === 'Woman';
  for (const item of h.choices.get('filter-intention')) item.checked = item.value === 'Marriage';
  h.choices.get('filter-vibe').find(item => item.value === 'Travel').checked = true;
  h.element('filter-verified').checked = true;
  h.element('filter-active').checked = true;
  await h.element('age-filter').emit('submit');
  await new Promise(resolve => setImmediate(resolve));
  const args = h.calls.discovery.at(-1);
  assert.equal(args.show_gender, 'Woman');
  assert.equal(args.intention, 'Marriage');
  assert.equal(args.selected_vibes[0], 'Travel');
  assert.equal(args.verified_only, true);
  assert.equal(args.active_only, true);
  const empty = h.element('discovery-card').children[0];
  assert.equal(empty.children[3].textContent, 'Relax filters');
  empty.children[3].onclick();
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(h.calls.discovery.at(-1).show_gender, 'Everyone');
  assert.equal(h.calls.discovery.at(-1).selected_vibes.length, 0);
  assert.equal(h.element('discovery-card').children[0].className, 'discovery-card');
  assert.equal(h.calls.activity, 1);
});

test('reset restores filter drafts and profile saves intention and interests', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  await h.element('open-filters').emit('click');
  h.element('age-max').value = '80';
  h.element('filter-verified').checked = true;
  h.choices.get('filter-vibe').find(item => item.value === 'Music').checked = true;
  await h.element('reset-filters').emit('click');
  assert.equal(h.element('age-max').value, 45);
  assert.equal(h.element('filter-verified').checked, false);
  assert.equal(h.choices.get('filter-vibe').some(item => item.checked), false);
  await h.element('close-filters').emit('click');
  await h.element('edit-profile').emit('click');
  h.element('profile-name').value = 'Test User';
  h.element('profile-bio').value = 'Hello';
  h.element('profile-age').value = '30';
  h.element('profile-gender').value = 'Man';
  h.element('profile-interest').value = 'Everyone';
  h.element('profile-intention').value = 'Marriage';
  h.choices.get('profile-vibe').find(item => item.value === 'Music').checked = true;
  h.element('profile-photo').files = [];
  await h.element('profile-form').emit('submit');
  await h.element('edit-profile').emit('click');
  assert.equal(h.element('profile-intention').value, 'Marriage');
  assert.equal(h.choices.get('profile-vibe').find(item => item.value === 'Music').checked, true);
});

test('location permission denial and missing migration are visible without uploading', async () => {
  const h = harness();
  h.db.locationError = new Error('location table missing');
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  assert.equal(h.element('dashboard-status').textContent, '');
  assert.equal(h.element('discovery-card').children[0].className, 'discovery-card');
  assert.match(h.element('location-status').textContent, /table missing/i);
  h.context.navigator.geolocation.getCurrentPosition = (resolve, reject) => reject({ code: 1 });
  h.element('location-country').value = 'PK';
  await h.element('location-enable').emit('click');
  assert.match(h.element('location-status').textContent, /permissions/i);
  assert.equal(h.calls.locations.length, 0);
});

test('location removal cannot race a pending permission request', async () => {
  const h = harness();
  h.element('signin-identity').value = 'test@example.invalid';
  h.element('signin-password').value = 'password123';
  await h.context.signIn();
  h.element('location-country').value = 'PK';
  let resolveLocation;
  h.context.navigator.geolocation.getCurrentPosition = resolve => { resolveLocation = resolve; };
  const enabling = h.element('location-enable').emit('click');
  assert.equal(h.element('location-disable').disabled, true);
  await h.element('location-disable').emit('click');
  assert.equal(h.calls.locations.length, 0);
  resolveLocation({ coords: { latitude: 24.86, longitude: 67.01 } });
  await enabling;
  assert.equal(h.element('location-disable').disabled, false);
  await h.element('location-disable').emit('click');
  assert.deepEqual(h.calls.locations.map(call => call[0]), ['upsert', 'delete']);
});
