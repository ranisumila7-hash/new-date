const test = require('node:test');
const assert = require('node:assert/strict');
const Module = require('node:module');

const actorId = '00000000-0000-0000-0000-000000000001';
const targetId = '00000000-0000-0000-0000-000000000002';

function harness(options = {}) {
  const calls = [];
  class Query {
    constructor(table) { this.table = table; this.filters = {}; }
    select() { return this; }
    eq(key, value) { this.filters[key] = value; return this; }
    update(value) { this.updateValue = value; return this; }
    maybeSingle() {
      if (this.table === 'sb_account_requests') return Promise.resolve({ data: options.missingRequest ? null : { id: 7 }, error: null });
      if (this.updateValue) {
        calls.push('ban');
        return Promise.resolve({ data: { id: targetId }, error: null });
      }
      if (this.filters.id === actorId) return Promise.resolve({ data: { is_admin: options.admin !== false, is_banned: false }, error: null });
      return Promise.resolve({ data: { is_admin: !!options.targetAdmin }, error: null });
    }
    then(resolve, reject) { calls.push('release'); return Promise.resolve({ error: null }).then(resolve, reject); }
  }
  const db = {
    auth: {
      getUser: async () => options.invalidToken
        ? { data: { user: null }, error: new Error('Invalid token') }
        : { data: { user: { id: actorId } }, error: null },
      admin: { deleteUser: async id => { calls.push(['deleteUser', id]); return { error: null }; } }
    },
    from: table => new Query(table),
    storage: { from: () => ({
      list: async prefix => ({
        data: prefix === targetId ? [{ name: 'photo', id: 'file' }, { name: 'nested', id: null }]
          : [{ name: 'photo2', id: 'file2' }],
        error: options.storageError ? new Error('Storage unavailable') : null
      }),
      remove: async paths => { calls.push(['remove', paths]); return { error: null }; }
    }) }
  };
  const original = Module._load;
  const handlerPath = require.resolve('../api/admin-delete-user');
  delete require.cache[handlerPath];
  Module._load = function (request, ...rest) {
    if (request === '@supabase/supabase-js') return { createClient: () => db };
    return original.call(this, request, ...rest);
  };
  let handler;
  try { handler = require(handlerPath); } finally { Module._load = original; delete require.cache[handlerPath]; }
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; return this; }
  };
  return { handler, calls, res };
}

test('only an active administrator can permanently delete a member', async () => {
  const oldUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
  const oldKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.invalid';
  process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-secret';
  try {
    const request = { method: 'POST', headers: { authorization: 'Bearer test' }, body: { userId: targetId, requestId: 7 } };
    const invalid = harness({ invalidToken: true });
    await invalid.handler(request, invalid.res);
    assert.equal(invalid.res.code, 401);
    assert.deepEqual(invalid.calls, []);
    const denied = harness({ admin: false });
    await denied.handler(request, denied.res);
    assert.equal(denied.res.code, 403);
    assert.deepEqual(denied.calls, []);
    const protectedAdmin = harness({ targetAdmin: true });
    await protectedAdmin.handler(request, protectedAdmin.res);
    assert.equal(protectedAdmin.res.code, 400);
    assert.deepEqual(protectedAdmin.calls, []);
    const missing = harness({ missingRequest: true });
    await missing.handler(request, missing.res);
    assert.equal(missing.res.code, 409);
    assert.deepEqual(missing.calls, []);
    const success = harness();
    await success.handler(request, success.res);
    assert.equal(success.res.code, 200);
    assert.deepEqual(success.calls, ['ban', ['remove', [`${targetId}/photo`, `${targetId}/nested/photo2`]], ['deleteUser', targetId]]);
    const failed = harness({ storageError: true });
    await failed.handler(request, failed.res);
    assert.equal(failed.res.code, 500);
    assert.deepEqual(failed.calls, ['ban', 'release']);
  } finally {
    if (oldUrl === undefined) delete process.env.EXPO_PUBLIC_SUPABASE_URL; else process.env.EXPO_PUBLIC_SUPABASE_URL = oldUrl;
    if (oldKey === undefined) delete process.env.SUPABASE_SERVICE_ROLE_KEY; else process.env.SUPABASE_SERVICE_ROLE_KEY = oldKey;
  }
});
