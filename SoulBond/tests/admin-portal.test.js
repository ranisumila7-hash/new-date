const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '..', 'admin-portal.js'), 'utf8');

async function harness(pathname = '/admin') {
  const calls = [];
  const member = {
    id: 'member', name: 'Member', age: 30, gender: 'Woman', interested_in: 'Everyone',
    bio: 'Hello', photo_path: 'member/photo', vibes: ['Music'], role: 'user',
    created_at: '2026-01-01', is_admin: false, is_banned: false, verified: false
  };
  class Element {
    constructor(tag) { this.tag = tag; this.children = []; this.style = {}; this.hidden = false; this.value = ''; }
    get firstChild() { return this.children[0]; }
    set textContent(value) { this.text = value; this.children = []; }
    get textContent() { return (this.text || '') + this.children.map(child => child.textContent).join(''); }
    append(...children) { this.children.push(...children); for (const child of children) child.parent = this; }
    appendChild(child) { this.append(child); return child; }
    prepend(child) { this.children.unshift(child); child.parent = this; }
    replaceChildren(...children) { this.children = []; this.append(...children); }
    setAttribute(name, value) { this[name] = value; }
    scrollIntoView() {}
    focus() {}
    remove() { if (this.parent) this.parent.children = this.parent.children.filter(child => child !== this); }
    querySelector(selector) { return find(this, item => item.tag === selector); }
  }
  function find(element, predicate) {
    if (predicate(element)) return element;
    for (const child of element.children) { const result = find(child, predicate); if (result) return result; }
    return null;
  }
  const document = {
    head: new Element('head'), body: new Element('body'),
    documentElement: { classList: { remove() {} } },
    createElement: tag => new Element(tag), addEventListener() {}, removeEventListener() {}
  };
  class Query {
    constructor(table) { this.table = table; this.filters = {}; }
    select(columns, options) { this.options = options; return this; }
    eq(key, value) { this.filters[key] = value; return this; }
    order() { return this; }
    range() { return this; }
    update(values) { calls.push(['update', this.table, values, this.filters]); this.values = values; return this; }
    insert(values) { calls.push(['insert', this.table, values]); return this; }
    delete() { calls.push(['delete', this.table]); return this; }
    maybeSingle() {
      if (this.table === 'sb_profiles' && this.filters.id === 'admin') {
        return Promise.resolve({ data: { id: 'admin', name: 'Admin', is_admin: true, is_banned: false } });
      }
      return Promise.resolve({ data: this.values ? { id: this.filters.id } : member });
    }
    then(resolve, reject) {
      let data = [];
      if (this.table === 'sb_account_requests') data = [{ id: 7, user_id: 'member', created_at: '2026-01-01' }];
      if (this.table === 'sb_matches') data = [{ id: 'match', user_1: 'one', user_2: 'two', created_at: '2026-01-01' }];
      if (this.table === 'sb_reports') data = [{ id: 'report', reason: 'Reason', reporter_id: 'one', reported_id: 'member' }];
      return Promise.resolve({ data, count: this.options && this.options.head ? 1 : null }).then(resolve, reject);
    }
  }
  const db = {
    from: table => new Query(table),
    auth: { getSession: async () => ({ data: { session: { user: { id: 'admin' }, access_token: 'token' } } }) },
    storage: { from: () => ({ createSignedUrl: async () => ({ data: { signedUrl: '/photo' } }) }) },
    rpc: async (name, args) => {
      calls.push(['rpc', name, args]);
      if (name === 'sb_admin_list_users') return { data: [member] };
      if (name === 'sb_admin_message_counts') return { data: [{ match_id: 'match', message_count: 3 }] };
      return { data: null };
    }
  };
  const context = {
    document, window: { location: { pathname }, confirm: () => true },
    supabase: { createClient: () => db }, console,
    fetch: async () => ({ ok: true, json: async () => ({ url: 'https://example.invalid', key: 'key' }) })
  };
  vm.runInNewContext(source, context);
  await new Promise(resolve => setImmediate(resolve));
  async function click(label) {
    const element = find(document.body, item => item.tag === 'button' && item.textContent.trim() === label);
    assert.ok(element, `Missing button: ${label}`);
    await element.onclick();
  }
  return { document, calls, click, find };
}

test('admin portal stays out of the public route', async () => {
  const app = await harness('/');
  assert.equal(app.document.body.children.length, 0);
  assert.equal(app.document.head.children.length, 0);
});

test('admin sections load independently and member roles and interests are available', async () => {
  const app = await harness();
  await app.click('◎Users & Roles');
  await app.click('Verified');
  assert.equal(app.calls.filter(call => call[1] === 'sb_admin_list_users').at(-1)[2].user_filter, 'verified');
  await app.click('View profile');
  assert.ok(app.document.body.textContent.includes('Music'));
  const select = app.find(app.document.body, item => item.tag === 'select');
  select.value = 'moderator';
  await app.click('Change role');
  const update = app.calls.find(call => call[0] === 'update' && call[1] === 'sb_profiles');
  assert.equal(update[2].role, 'moderator');
  assert.equal(update[3].role, 'user');
  await app.click('♡Matches & Activity');
  assert.ok(app.document.body.textContent.includes('3 messages'));
  assert.ok(app.calls.some(call => call[1] === 'sb_admin_message_counts'));
  await app.click('⚑Safety & Reports');
  await app.click('Dismiss');
  assert.ok(app.calls.some(call => call[0] === 'update' && call[1] === 'sb_reports' && call[2].status === 'dismissed'));
  await app.click('◇Verifications');
  await app.click('Approve');
  assert.ok(app.calls.some(call => call[1] === 'sb_admin_review_verification' && call[2].approve === true));
  await app.click('▤Deletion Requests');
  await app.click('Reject');
  assert.ok(app.calls.some(call => call[0] === 'update' && call[1] === 'sb_account_requests' && call[2].status === 'rejected'));
});

test('dashboard cards open the corresponding filtered views', async () => {
  const app = await harness();
  await app.click('Verified✦1View verified members');
  assert.equal(app.calls.filter(call => call[1] === 'sb_admin_list_users').at(-1)[2].user_filter, 'verified');
  await app.click('▦Dashboard');
  await app.click('Open reports⚑1Review reports');
  assert.ok(app.document.body.textContent.includes('Safety center'));
  assert.ok(app.document.body.textContent.includes('Reason'));
});
