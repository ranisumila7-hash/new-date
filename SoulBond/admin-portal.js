(function () {
  'use strict';
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/admin-portal.css';
  document.head.appendChild(link);
  document.body.replaceChildren();
  document.body.className = 'admin-body';
  document.documentElement.classList.remove('admin-route');
  document.title = 'SoulBond Admin Portal';

  const root = document.createElement('main');
  root.className = 'admin-shell';
  document.body.appendChild(root);
  let db;
  let message;
  let search = '';
  const pages = { users: 0, requests: 0, reports: 0, blocks: 0 };
  const pageSize = 25;

  function node(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function button(label, action, className) {
    const element = node('button', className, label);
    element.type = 'button';
    element.onclick = async () => {
      element.disabled = true;
      try { await action(); } catch (error) { showError(error); }
      finally { element.disabled = false; }
    };
    return element;
  }
  function showError(error) {
    if (message) {
      message.textContent = error.message || 'An unexpected error occurred.';
      message.hidden = false;
      message.scrollIntoView({ block: 'nearest' });
    }
  }
  function checked(result) {
    if (result.error) throw result.error;
    return result;
  }
  function input(type, placeholder) {
    const element = node('input');
    element.type = type;
    element.placeholder = placeholder;
    element.required = true;
    return element;
  }
  async function checkAdmin(user) {
    const result = checked(await db.from('sb_profiles').select('is_admin,is_banned').eq('id', user.id).maybeSingle());
    if (!result.data || !result.data.is_admin || result.data.is_banned) {
      checked(await db.auth.signOut());
      throw new Error('Access Denied. This account is not an active administrator.');
    }
  }
  function login(notice) {
    root.replaceChildren();
    const panel = node('section', 'admin-panel admin-login');
    panel.append(node('h1', '', 'SoulBond Admin Portal'), node('p', '', 'Sign in with your administrator account.'));
    message = node('div', 'admin-message', notice || '');
    message.hidden = !notice;
    message.setAttribute('role', 'alert');
    const form = node('form');
    const email = input('email', 'Email');
    const password = input('password', 'Password');
    email.autocomplete = 'username';
    password.autocomplete = 'current-password';
    email.setAttribute('aria-label', 'Email');
    password.setAttribute('aria-label', 'Password');
    const submit = node('button', '', 'Sign in');
    submit.type = 'submit';
    submit.disabled = !db;
    form.append(email, password, submit);
    form.onsubmit = async event => {
      event.preventDefault();
      submit.disabled = true;
      message.hidden = true;
      try {
        const result = checked(await db.auth.signInWithPassword({ email: email.value.trim(), password: password.value }));
        await checkAdmin(result.data.user);
        await dashboard();
      } catch (error) { showError(error); }
      finally { submit.disabled = false; password.value = ''; }
    };
    panel.append(message, form);
    root.append(panel);
  }
  async function count(table, filters) {
    let query = db.from(table).select('*', { count: 'exact', head: true });
    for (const [column, value] of filters || []) query = query.eq(column, value);
    return checked(await query).count;
  }
  function addPaging(section, key, rows) {
    const controls = node('div', 'admin-toolbar');
    if (pages[key] > 0) controls.append(button('Previous', async () => { pages[key]--; await dashboard(); }, 'secondary'));
    controls.append(node('span', '', `Page ${pages[key] + 1}`));
    if (rows.length === pageSize) controls.append(button('Next', async () => { pages[key]++; await dashboard(); }, 'secondary'));
    section.append(controls);
  }
  function row(title, detail) {
    const container = node('div', 'admin-row');
    const info = node('div', 'admin-row-info');
    info.append(node('strong', '', title), node('span', '', detail));
    container.append(info);
    return container;
  }
  function section(title) {
    const element = node('section', 'admin-panel');
    element.append(node('h2', '', title));
    return element;
  }
  async function deleteAccount(userId, requestId) {
    if (!window.confirm('Permanently delete this account, its photos and related data? This cannot be undone.')) return;
    const session = checked(await db.auth.getSession()).data.session;
    if (!session) throw new Error('Your session expired. Sign in again.');
    const response = await fetch('/api/admin-delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ userId, requestId })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Account deletion failed.');
    await dashboard();
  }
  async function dashboard() {
    message.hidden = true;
    const counts = await Promise.all([
      count('sb_profiles'), count('sb_verified_profiles'), count('sb_matches'),
      count('sb_account_requests', [['kind', 'verification'], ['status', 'pending']]),
      count('sb_account_requests', [['kind', 'deletion'], ['status', 'pending']]),
      count('sb_reports', [['status', 'open']])
    ]);
    let usersQuery = db.from('sb_profiles').select('id,name,age,gender,photo_path,is_admin,is_banned').order('created_at', { ascending: false });
    if (search) usersQuery = usersQuery.ilike('name', `%${search.replace(/[%_\\]/g, '\\$&')}%`);
    const [usersResult, requestsResult, reportsResult, blocksResult] = await Promise.all([
      usersQuery.range(pages.users * pageSize, (pages.users + 1) * pageSize - 1),
      db.from('sb_account_requests').select('*').eq('status', 'pending').order('created_at', { ascending: false }).range(pages.requests * pageSize, (pages.requests + 1) * pageSize - 1),
      db.from('sb_reports').select('*').eq('status', 'open').order('created_at', { ascending: false }).range(pages.reports * pageSize, (pages.reports + 1) * pageSize - 1),
      db.from('sb_blocks').select('*').order('created_at', { ascending: false }).range(pages.blocks * pageSize, (pages.blocks + 1) * pageSize - 1)
    ]);
    const users = checked(usersResult).data;
    const requests = checked(requestsResult).data;
    const reports = checked(reportsResult).data;
    const blocks = checked(blocksResult).data;
    const verified = users.length
      ? checked(await db.from('sb_verified_profiles').select('user_id').in('user_id', users.map(user => user.id))).data
      : [];
    const verifiedIds = new Set(verified.map(item => item.user_id));
    root.replaceChildren();
    const header = node('header', 'admin-header');
    header.append(node('h1', '', 'SoulBond Admin Portal'), button('Sign out', async () => {
      checked(await db.auth.signOut());
      login();
    }, 'secondary'));
    root.append(header);
    message = node('div', 'admin-message');
    message.hidden = true;
    message.setAttribute('role', 'alert');
    root.append(message);
    const stats = node('div', 'admin-stats');
    ['Total users', 'Verified users', 'Total matches', 'Pending verifications', 'Pending deletions', 'Open reports'].forEach((label, index) => {
      const card = node('div', 'admin-stat');
      card.append(node('strong', '', String(counts[index])), node('span', '', label));
      stats.append(card);
    });
    root.append(stats);

    const people = section('Users');
    const toolbar = node('form', 'admin-toolbar');
    const searchInput = input('search', 'Search by name');
    searchInput.required = false;
    searchInput.value = search;
    searchInput.setAttribute('aria-label', 'Search users by name');
    const searchButton = node('button', '', 'Search');
    searchButton.type = 'submit';
    toolbar.append(searchInput, searchButton);
    toolbar.onsubmit = async event => {
      event.preventDefault();
      search = searchInput.value.trim();
      pages.users = 0;
      try { await dashboard(); } catch (error) { showError(error); }
    };
    people.append(toolbar);
    if (!users.length) people.append(node('p', 'admin-empty', 'No users found.'));
    for (const user of users) {
      const isVerified = verifiedIds.has(user.id);
      const item = row(`${user.name}, ${user.age}`, `${user.gender} · ${isVerified ? 'Verified' : 'Not verified'} · ${user.is_banned ? 'Banned' : 'Active'}`);
      if (user.photo_path) {
        const image = node('img', 'admin-avatar');
        image.alt = '';
        const photo = await db.storage.from('soulbond-profile-photos').createSignedUrl(user.photo_path, 60);
        if (photo.error) item.append(node('span', '', 'Photo unavailable'));
        else {
          image.src = photo.data.signedUrl;
          item.prepend(image);
        }
      }
      item.append(button(isVerified ? 'Revoke tick' : 'Grant tick', async () => {
        checked(isVerified
          ? await db.from('sb_verified_profiles').delete().eq('user_id', user.id)
          : await db.from('sb_verified_profiles').insert({ user_id: user.id }));
        await dashboard();
      }, 'secondary'));
      if (!user.is_admin) {
        item.append(button(user.is_banned ? 'Unban' : 'Ban', async () => {
          checked(await db.from('sb_profiles').update({ is_banned: !user.is_banned }).eq('id', user.id).eq('is_admin', false));
          await dashboard();
        }, 'secondary'));
        item.append(button('Delete', () => deleteAccount(user.id), 'danger'));
      }
      people.append(item);
    }
    addPaging(people, 'users', users);
    root.append(people);

    const queue = section('Pending requests');
    if (!requests.length) queue.append(node('p', 'admin-empty', 'No pending requests.'));
    for (const request of requests) {
      const item = row(request.kind === 'verification' ? 'Verification request' : 'Deletion request', `${request.user_id} · ${new Date(request.created_at).toLocaleString()}`);
      item.append(button('Approve', async () => {
        if (request.kind === 'deletion') return deleteAccount(request.user_id, request.id);
        checked(await db.rpc('sb_admin_review_verification', { request_id: request.id, approve: true }));
        await dashboard();
      }));
      item.append(button('Reject', async () => {
        if (request.kind === 'verification') checked(await db.rpc('sb_admin_review_verification', { request_id: request.id, approve: false }));
        else checked(await db.from('sb_account_requests').update({ status: 'rejected' }).eq('id', request.id).eq('status', 'pending'));
        await dashboard();
      }, 'secondary'));
      queue.append(item);
    }
    addPaging(queue, 'requests', requests);
    root.append(queue);

    const safety = section('Safety reports');
    if (!reports.length) safety.append(node('p', 'admin-empty', 'No open reports.'));
    for (const report of reports) {
      const item = row(report.reason, `Reporter: ${report.reporter_id} · Reported: ${report.reported_id}`);
      item.append(button('Resolve', async () => {
        checked(await db.from('sb_reports').update({ status: 'resolved' }).eq('id', report.id));
        await dashboard();
      }, 'secondary'));
      safety.append(item);
    }
    addPaging(safety, 'reports', reports);
    root.append(safety);

    const blockSection = section('Blocks');
    if (!blocks.length) blockSection.append(node('p', 'admin-empty', 'No blocks.'));
    for (const block of blocks) {
      const item = row('Blocked profile', `${block.blocker_id} → ${block.blocked_id}`);
      item.append(button('Remove block', async () => {
        if (!window.confirm('Remove this block?')) return;
        checked(await db.from('sb_blocks').delete().eq('blocker_id', block.blocker_id).eq('blocked_id', block.blocked_id));
        await dashboard();
      }, 'secondary'));
      blockSection.append(item);
    }
    addPaging(blockSection, 'blocks', blocks);
    root.append(blockSection);
    root.append(button('Refresh', dashboard, 'secondary'));
  }
  async function start() {
    login('Connecting to Supabase...');
    try {
      const response = await fetch('/api/public-config', { cache: 'no-store' });
      if (!response.ok) throw new Error('Supabase configuration is unavailable.');
      const config = await response.json();
      db = supabase.createClient(config.url, config.key, { auth: { storageKey: 'soulbond-admin-session' } });
      const session = checked(await db.auth.getSession()).data.session;
      if (!session) { login(); return; }
      await checkAdmin(session.user);
      await dashboard();
    } catch (error) { login(error.message || 'Unable to start the admin portal.'); }
  }
  start();
}());
