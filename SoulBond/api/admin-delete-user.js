const { createClient } = require('@supabase/supabase-js');

module.exports = async function (req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed.' });
  }
  const token = /^Bearer (.+)$/.exec(req.headers.authorization || '');
  const target = req.body && req.body.userId;
  const requestId = req.body && req.body.requestId;
  if (!token || typeof target !== 'string' || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target) ||
      (requestId !== undefined && (!Number.isSafeInteger(requestId) || requestId <= 0))) {
    return res.status(400).json({ error: 'Invalid request.' });
  }
  if (!process.env.EXPO_PUBLIC_SUPABASE_URL || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return res.status(503).json({ error: 'Account deletion is not configured on the server.' });
  }
  const db = createClient(process.env.EXPO_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false }
  });
  let claimed = false;
  try {
    const identity = await db.auth.getUser(token[1]);
    if (identity.error || !identity.data.user) return res.status(401).json({ error: 'Please sign in again.' });
    const actor = await db.from('sb_profiles').select('is_admin,is_banned').eq('id', identity.data.user.id).maybeSingle();
    if (actor.error) throw actor.error;
    if (!actor.data || !actor.data.is_admin || actor.data.is_banned) return res.status(403).json({ error: 'Access denied.' });
    if (identity.data.user.id === target) return res.status(400).json({ error: 'You cannot delete your own account here.' });
    const victim = await db.from('sb_profiles').select('is_admin').eq('id', target).maybeSingle();
    if (victim.error) throw victim.error;
    if (!victim.data || victim.data.is_admin) return res.status(400).json({ error: 'User not found or is an administrator.' });
    if (requestId !== undefined) {
      const request = await db.from('sb_account_requests').update({ status: 'processing' }).eq('id', requestId)
        .eq('user_id', target).eq('kind', 'deletion').eq('status', 'pending').select('id').maybeSingle();
      if (request.error) throw request.error;
      if (!request.data) return res.status(409).json({ error: 'Pending deletion request not found.' });
      claimed = true;
    }

    const blocked = await db.from('sb_profiles').update({ is_banned: true }).eq('id', target)
      .eq('is_admin', false).select('id').maybeSingle();
    if (blocked.error) throw blocked.error;
    if (!blocked.data) throw new Error('User not found or is an administrator.');
    const bucket = db.storage.from('soulbond-profile-photos');
    const paths = [];
    async function collect(prefix) {
      let offset = 0;
      while (true) {
        const result = await bucket.list(prefix, { limit: 1000, offset });
        if (result.error) throw result.error;
        for (const item of result.data) {
          const path = `${prefix}/${item.name}`;
          if (item.id) paths.push(path);
          else await collect(path);
        }
        if (result.data.length < 1000) break;
        offset += result.data.length;
      }
    }
    await collect(target);
    for (let i = 0; i < paths.length; i += 1000) {
      const result = await bucket.remove(paths.slice(i, i + 1000));
      if (result.error) throw result.error;
    }
    const deleted = await db.auth.admin.deleteUser(target);
    if (deleted.error) throw deleted.error;
    return res.status(200).json({ ok: true });
  } catch (error) {
    console.error('Admin account deletion failed:', error.message);
    if (claimed) {
      const release = await db.from('sb_account_requests').update({ status: 'pending' })
        .eq('id', requestId).eq('status', 'processing');
      if (release.error) console.error('Unable to release deletion request:', release.error.message);
    }
    return res.status(500).json({ error: 'Deletion failed. The account may remain banned; check server logs and retry.' });
  }
};
