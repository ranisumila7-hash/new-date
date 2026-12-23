(function () {
  'use strict';
  if (window.location.pathname !== '/admin') return;

  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '/admin-portal.css';
  document.head.appendChild(link);
  document.body.replaceChildren();
  document.body.className = 'admin-body';
  document.documentElement.classList.remove('admin-route');
  document.title = 'SoulBond Admin Portal';

  const root = document.createElement('div');
  root.className = 'admin-shell';
  document.body.appendChild(root);
  const pageSize = 25;
  const navigation = [
    ['dashboard', 'Overview', 'Dashboard', 'â–¦'],
    ['users', 'People', 'Users & Roles', 'â—Ž'],
    ['verifications', 'People', 'Verifications', 'â—‡'],
    ['matches', 'Moderation', 'Matches & Activity', 'â™¡'],
    ['safety', 'Moderation', 'Safety & Reports', 'âš‘'],
    ['deletions', 'Moderation', 'Deletion Requests', 'â–¤']
  ];
  const state = { view: 'dashboard', userFilter: 'all', search: '', safety: 'reports', pages: {} };
  let db;
  let actor;
  let message;
  let content;
  let navigationButtons = [];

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
    console.error('Admin portal:', error);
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
    element.setAttribute('aria-label', placeholder);
    return element;
  }
  function date(value) {
    return value ? new Date(value).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : 'Unknown';
  }
  function section(title, subtitle) {
    const element = node('section', 'admin-panel');
    const heading = node('div', 'admin-panel-heading');
    heading.append(node('h2', '', title));
    if (subtitle) heading.append(node('p', '', subtitle));
    element.append(heading);
    return element;
  }
  function row(title, detail) {
    const element = node('div', 'admin-row');
    const info = node('div', 'admin-row-info');
    info.append(node('strong', '', title), node('span', '', detail));
    element.append(info);
    return element;
  }
  function empty(element, text) { element.append(node('p', 'admin-empty', text)); }
  function page(key) { return state.pages[key] || 0; }
  function paging(element, key, rows) {
    const controls = node('div', 'admin-pagination');
    controls.append(button('â† Previous', async () => { state.pages[key] = page(key) - 1; await render(); }, 'admin-button secondary'));
    controls.firstChild.disabled = page(key) === 0;
    controls.append(node('span', '', `Page ${page(key) + 1}`));
    const next = button('Next â†’', async () => { state.pages[key] = page(key) + 1; await render(); }, 'admin-button secondary');
    next.disabled = rows.length < pageSize;
    controls.append(next);
    element.append(controls);
  }
  function range(query, key) {
    return query.range(page(key) * pageSize, (page(key) + 1) * pageSize - 1);
  }
  async function checkAdmin(user) {
    const result = checked(await db.from('sb_profiles').select('id,name,is_admin,is_banned').eq('id', user.id).maybeSingle());
    if (!result.data || !result.data.is_admin || result.data.is_banned) {
      checked(await db.auth.signOut());
      throw new Error('Access denied. This account is not an active administrator.');
    }
    actor = result.data;
  }
  function login(notice) {
    root.replaceChildren();
    root.className = 'admin-shell admin-login-shell';
    const panel = node('section', 'admin-panel admin-login');
    panel.append(node('div', 'admin-brand-mark', 'S'), node('h1', '', 'Admin sign in'),
      node('p', '', 'Welcome back. Sign in to manage SoulBond.'));
    message = node('div', 'admin-message', notice || '');
    message.hidden = !notice;
    message.setAttribute('role', 'alert');
    const form = node('form', 'admin-login-form');
    const email = input('email', 'Email address');
    const password = input('password', 'Password');
    email.required = password.required = true;
    email.autocomplete = 'username';
    password.autocomplete = 'current-password';
    const submit = node('button', 'admin-button primary', 'Sign in');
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
        await render();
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
  async function signedPhoto(path, className, alt) {
    if (!path) return node('div', `${className} admin-photo-placeholder`, 'â€”');
    const photo = checked(await db.storage.from('soulbond-profile-photos').createSignedUrl(path, 300));
    const image = node('img', className);
    image.alt = alt;
    image.src = photo.data.signedUrl;
    return image;
  }
  async function loadUsers(filter, offset, limit, search) {
    return checked(await db.rpc('sb_admin_list_users', {
      search_term: search || '', user_filter: filter, page_offset: offset, page_limit: limit
    })).data;
  }
  async function updateOne(table, values, filters) {
    let query = db.from(table).update(values);
    for (const [column, value] of filters) query = query.eq(column, value);
    const result = checked(await query.select('*').maybeSingle());
    if (!result.data) throw new Error('This item changed or is no longer available. Refresh and try again.');
  }
  async function deleteAccount(userId, requestId) {
    if (!window.confirm('Permanently delete this account, its photos and related data? This cannot be undone.')) return false;
    const session = checked(await db.auth.getSession()).data.session;
    if (!session) throw new Error('Your session expired. Sign in again.');
    const response = await fetch('/api/admin-delete-user', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${session.access_token}` },
      body: JSON.stringify({ userId, requestId })
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Account deletion failed.');
    await render();
    return true;
  }
  function buildShell() {
    root.replaceChildren();
    root.className = 'admin-shell';
    const sidebar = node('aside', 'admin-sidebar');
    const brand = node('div', 'admin-brand');
    const brandText = node('div');
    brandText.append(node('strong', '', 'SoulBond'), node('span', '', 'ADMIN WORKSPACE'));
    brand.append(node('div', 'admin-brand-mark', 'S'), brandText);
    sidebar.append(brand, node('div', 'admin-sidebar-label', 'WORKSPACE'));
    const nav = node('nav', 'admin-nav');
    nav.setAttribute('aria-label', 'Admin navigation');
    navigationButtons = [];
    let lastGroup = 'Overview';
    for (const [key, group, label, icon] of navigation) {
      if (group !== lastGroup) nav.append(node('div', 'admin-sidebar-label', group.toUpperCase()));
      lastGroup = group;
      const item = button('', async () => {
        state.view = key;
        await render();
        const index = navigation.findIndex(entry => entry[0] === key);
        navigationButtons[index].focus();
      }, `admin-nav-item${state.view === key ? ' active' : ''}`);
      navigationButtons.push(item);
      item.append(node('span', 'admin-nav-icon', icon), node('span', '', label));
      if (state.view === key) item.setAttribute('aria-current', 'page');
      nav.append(item);
    }
    sidebar.append(nav);
    const footer = node('div', 'admin-sidebar-footer');
    footer.append(node('div', 'admin-footer-avatar', (actor.name || 'A').charAt(0).toUpperCase()));
    const info = node('div', 'admin-footer-info');
    info.append(node('strong', '', actor.name || 'Administrator'), node('span', '', 'Administrator'));
    footer.append(info, button('Sign out', async () => { checked(await db.auth.signOut()); login(); }, 'admin-signout'));
    sidebar.append(footer);
    const main = node('main', 'admin-main');
    const top = node('header', 'admin-topbar');
    const current = navigation.find(item => item[0] === state.view);
    top.append(node('div', 'admin-breadcrumb', `Workspace  /  ${current[2]}`),
      node('span', 'admin-top-badge', 'â—  Admin portal'));
    content = node('div', 'admin-content');
    message = node('div', 'admin-message');
    message.hidden = true;
    message.setAttribute('role', 'alert');
    main.append(top, message, content);
    root.append(sidebar, main);
  }
  function pageHeading(title, description) {
    const heading = node('div', 'admin-page-heading');
    const text = node('div');
    text.append(node('div', 'admin-eyebrow', 'SOULBOND ADMIN'), node('h1', '', title), node('p', '', description));
    heading.append(text, button('â†»  Refresh', render, 'admin-button secondary'));
    content.append(heading);
  }
  function bar(label, value, total, color) {
    const item = node('div', 'admin-bar-item');
    const labelRow = node('div', 'admin-bar-label');
    labelRow.append(node('span', '', label), node('strong', '', String(value)));
    const track = node('div', 'admin-bar-track');
    const fill = node('div', `admin-bar-fill ${color}`);
    fill.style.width = `${total ? Math.min(100, value / total * 100) : 0}%`;
    track.append(fill);
    item.append(labelRow, track);
    return item;
  }
  async function dashboard() {
    pageHeading('Dashboard', 'A snapshot of your community and what needs attention.');
    const [total, verified, matches, pending, reports, men, women, nonbinary, banned, recent] = await Promise.all([
      count('sb_profiles'), count('sb_verified_profiles'), count('sb_matches'),
      count('sb_account_requests', [['kind', 'verification'], ['status', 'pending']]),
      count('sb_reports', [['status', 'open']]), count('sb_profiles', [['gender', 'Man']]),
      count('sb_profiles', [['gender', 'Woman']]), count('sb_profiles', [['gender', 'Non-binary']]),
      count('sb_profiles', [['is_banned', true]]), loadUsers('all', 0, 5, '')
    ]);
    const stats = node('div', 'admin-stats');
    [
      ['Total users', total, 'â—Ž', 'View members', 'users', 'all'],
      ['Verified', verified, 'âœ¦', 'View verified members', 'users', 'verified'],
      ['Matches', matches, 'â™¡', 'View matches', 'matches'],
      ['Pending verifications', pending, 'â—‡', 'Review requests', 'verifications'],
      ['Open reports', reports, 'âš‘', 'Review reports', 'safety']
    ].forEach(([label, value, icon, caption, view, filter]) => {
      const card = button('', async () => {
        state.view = view;
        if (view === 'users') { state.userFilter = filter; state.search = ''; state.pages.users = 0; }
        if (view === 'safety') state.safety = 'reports';
        await render();
      }, 'admin-stat');
      const head = node('div', 'admin-stat-head');
      head.append(node('span', '', label), node('span', 'admin-stat-icon', icon));
      card.append(head, node('strong', '', String(value)), node('small', '', caption));
      stats.append(card);
    });
    content.append(stats);
    const grid = node('div', 'admin-overview-grid');
    const gender = section('Gender breakdown', 'Community distribution');
    gender.append(bar('Men', men, total, 'pink'), bar('Women', women, total, 'purple'), bar('Non-binary', nonbinary, total, 'blue'));
    const status = section('Account status', 'Current member standing');
    status.append(bar('Active', total - banned, total, 'green'), bar('Banned', banned, total, 'red'), bar('Verified', verified, total, 'purple'));
    grid.append(gender, status);
    content.append(grid);
    const signups = section('Recent signups', 'The newest members of your community');
    if (!recent.length) empty(signups, 'No signups yet.');
    for (const user of recent) {
      const item = row(user.name, `${user.gender} Â· Joined ${date(user.created_at)}`);
      item.prepend(await signedPhoto(user.photo_path, 'admin-avatar', ''));
      item.append(node('span', `admin-pill ${user.is_banned ? 'warning' : 'success'}`, user.is_banned ? 'Banned' : 'Active'));
      signups.append(item);
    }
    content.append(signups);
  }
  function tabs(items, active, onSelect) {
    const wrap = node('div', 'admin-tabs');
    for (const [key, label] of items) {
      const tab = button(label, () => onSelect(key), `admin-tab${key === active ? ' active' : ''}`);
      if (key === active) tab.setAttribute('aria-current', 'page');
      wrap.append(tab);
    }
    return wrap;
  }
  async function profileDrawer(user) {
    const overlay = node('div', 'admin-overlay');
    const drawer = node('section', 'admin-drawer');
    const opener = document.activeElement;
    drawer.setAttribute('role', 'dialog');
    drawer.setAttribute('aria-modal', 'true');
    drawer.setAttribute('aria-label', `Profile of ${user.name}`);
    const previousMessage = message;
    const drawerMessage = node('div', 'admin-message admin-drawer-message');
    drawerMessage.hidden = true;
    drawerMessage.setAttribute('role', 'alert');
    const close = () => {
      overlay.remove();
      document.removeEventListener('keydown', onKey);
      if (message === drawerMessage) message = previousMessage;
      if (opener && opener.isConnected) opener.focus();
    };
    const onKey = event => {
      if (event.key === 'Escape') { close(); return; }
      if (event.key !== 'Tab') return;
      const focusable = drawer.querySelectorAll('button:not(:disabled), select:not(:disabled)');
      if (!focusable.length) return;
      if (event.shiftKey && document.activeElement === focusable[0]) {
        event.preventDefault();
        focusable[focusable.length - 1].focus();
      } else if (!event.shiftKey && document.activeElement === focusable[focusable.length - 1]) {
        event.preventDefault();
        focusable[0].focus();
      }
    };
    overlay.onclick = event => { if (event.target === overlay) close(); };
    const head = node('div', 'admin-drawer-head');
    head.append(node('h2', '', 'Member profile'), button('âœ•', close, 'admin-icon-button'));
    drawer.append(head, drawerMessage, await signedPhoto(user.photo_path, 'admin-profile-photo', `Photo of ${user.name}`),
      node('h2', 'admin-profile-name', `${user.name}, ${user.age}`),
      node('p', 'admin-profile-id', user.id));
    for (const [label, value] of [
      ['Bio', user.bio], ['City', 'Not collected'], ['Interests', (user.vibes || []).join(', ') || 'Not provided'],
      ['Looking for', user.looking_for], ['Interested in', user.interested_in], ['Gender', user.gender], ['Joined', date(user.created_at)]
    ]) {
      const field = node('div', 'admin-profile-field');
      field.append(node('span', '', label), node('p', '', value || 'Not provided'));
      drawer.append(field);
    }
    const actions = node('div', 'admin-drawer-actions');
    actions.append(button(user.verified ? 'Revoke blue tick' : 'Grant blue tick', async () => {
      if (!window.confirm(`${user.verified ? 'Revoke' : 'Grant'} the blue tick for ${user.name}?`)) return;
      checked(user.verified
        ? await db.from('sb_verified_profiles').delete().eq('user_id', user.id)
        : await db.from('sb_verified_profiles').insert({ user_id: user.id }));
      close();
      await render();
    }, 'admin-button secondary'));
    const roleLabel = node('label', 'admin-role-label', 'Role');
    const select = node('select');
    select.setAttribute('aria-label', 'Change role');
    for (const role of ['user', 'moderator', 'admin']) {
      const option = node('option', '', role);
      option.value = role;
      option.selected = role === user.role;
      select.append(option);
    }
    select.disabled = user.id === actor.id;
    roleLabel.append(select);
    const changeRole = button('Change role', async () => {
      if (select.value === user.role) return;
      if (!window.confirm(`Change ${user.name}'s role to ${select.value}?`)) return;
      await updateOne('sb_profiles', { role: select.value }, [['id', user.id], ['role', user.role]]);
      close();
      await render();
    }, 'admin-button secondary');
    changeRole.disabled = user.id === actor.id;
    actions.append(roleLabel, changeRole);
    if (!user.is_admin) {
      actions.append(button(user.is_banned ? 'Unban' : 'Ban', async () => {
        if (!window.confirm(`${user.is_banned ? 'Unban' : 'Ban'} ${user.name}?`)) return;
        await updateOne('sb_profiles', { is_banned: !user.is_banned }, [['id', user.id], ['is_admin', false], ['is_banned', user.is_banned]]);
        close();
        await render();
      }, 'admin-button secondary'));
      actions.append(button('Delete account', async () => { if (await deleteAccount(user.id)) close(); }, 'admin-button danger'));
    }
    drawer.append(actions);
    overlay.append(drawer);
    document.body.append(overlay);
    message = drawerMessage;
    document.addEventListener('keydown', onKey);
    head.querySelector('button').focus();
  }
  async function users() {
    pageHeading('Users & Roles', 'Manage members, verification and account access.');
    const panel = section('All members', 'Search and review profiles in your community');
    panel.append(tabs([['all', 'All'], ['verified', 'Verified'], ['banned', 'Banned'], ['admins', 'Admins']], state.userFilter, async key => {
      state.userFilter = key; state.pages.users = 0; await render();
    }));
    const form = node('form', 'admin-search');
    const search = input('search', 'Search members by name');
    search.value = state.search;
    const submit = node('button', 'admin-button primary', 'Search');
    submit.type = 'submit';
    form.append(search, submit);
    form.onsubmit = async event => {
      event.preventDefault();
      state.search = search.value.trim(); state.pages.users = 0;
      try { await render(); } catch (error) { showError(error); }
    };
    panel.append(form);
    const list = await loadUsers(state.userFilter, page('users') * pageSize, pageSize, state.search);
    if (!list.length) empty(panel, 'No members found.');
    for (const user of list) {
      const item = row(`${user.name}, ${user.age}`, `${user.gender} Â· ${user.role} Â· Joined ${date(user.created_at)}`);
      item.prepend(await signedPhoto(user.photo_path, 'admin-avatar', ''));
      if (user.verified) item.append(node('span', 'admin-pill verified', 'âœ¦ Verified'));
      item.append(node('span', `admin-pill ${user.is_banned ? 'warning' : 'success'}`, user.is_banned ? 'Banned' : 'Active'));
      item.append(button('View profile', () => profileDrawer(user), 'admin-button secondary'));
      panel.append(item);
    }
    paging(panel, 'users', list);
    content.append(panel);
  }
  async function requests(kind) {
    const verification = kind === 'verification';
    pageHeading(verification ? 'Verifications' : 'Deletion Requests',
      verification ? 'Review blue tick requests and verify member profiles.' : 'Review requests to permanently remove accounts.');
    const panel = section(verification ? 'Verification queue' : 'Deletion queue', 'Pending requests');
    const key = kind;
    const list = checked(await range(db.from('sb_account_requests').select('*').eq('kind', kind).eq('status', 'pending')
      .order('created_at', { ascending: false }), key)).data;
    if (!list.length) empty(panel, 'No pending requests.');
    for (const request of list) {
      const profile = checked(await db.from('sb_profiles').select('id,name,photo_path').eq('id', request.user_id).maybeSingle()).data;
      const item = row(profile ? profile.name : request.user_id, `Requested ${date(request.created_at)} Â· ${request.user_id}`);
      if (verification && profile) item.prepend(await signedPhoto(profile.photo_path, 'admin-request-photo', `Photo of ${profile.name}`));
      if (verification) {
        const { data: kycDocs } = await db.from('sb_verification_requests').select('*').eq('user_id', request.user_id).order('created_at', { ascending: false }).limit(1);
        if (kycDocs && kycDocs.length) {
          const k = kycDocs[0];
          const kycWrap = node('div', 'admin-kyc-docs');
          kycWrap.style.cssText = 'display:flex;gap:12px;align-items:center;margin:10px 0;flex-wrap:wrap;width:100%;';
          const badge = node('span', '', `ID Type: ${k.id_type || 'ID'}`);
          badge.style.cssText = 'background:#fdf0f3;color:#c94f68;padding:4px 10px;border-radius:999px;font-size:12px;font-weight:700;';
          kycWrap.append(badge);
          if (k.id_document_url) {
            const dImg = document.createElement('img');
            dImg.src = k.id_document_url; dImg.alt = 'ID Document'; dImg.title = 'Click to view full ID';
            dImg.style.cssText = 'width:84px;height:60px;object-fit:cover;border-radius:8px;border:1.5px solid #ddd;cursor:pointer;';
            dImg.onclick = () => { const w = window.open(''); w.document.write('<img src="' + k.id_document_url + '" style="max-width:100%">'); };
            kycWrap.append(dImg);
          }
          if (k.selfie_url) {
            const sImg = document.createElement('img');
            sImg.src = k.selfie_url; sImg.alt = 'Live Selfie'; sImg.title = 'Live Camera Selfie';
            sImg.style.cssText = 'width:60px;height:60px;object-fit:cover;border-radius:50%;border:2px solid #23744a;cursor:pointer;';
            sImg.onclick = () => { const w = window.open(''); w.document.write('<img src="' + k.selfie_url + '" style="max-width:100%">'); };
            kycWrap.append(sImg);
          }
          item.append(kycWrap);
        }
      }
      item.append(button('Approve', async () => {
        if (!verification) return deleteAccount(request.user_id, request.id);
        if (!window.confirm('Approve this verification request?')) return;
        checked(await db.rpc('sb_admin_review_verification', { request_id: request.id, approve: true }));
        await render();
      }, 'admin-button primary'));
      item.append(button('Reject', async () => {
        if (!window.confirm('Reject this request?')) return;
        if (verification) checked(await db.rpc('sb_admin_review_verification', { request_id: request.id, approve: false }));
        else await updateOne('sb_account_requests', { status: 'rejected' }, [['id', request.id], ['kind', kind], ['status', 'pending']]);
        await render();
      }, 'admin-button secondary'));
      panel.append(item);
    }
    paging(panel, key, list);
    content.append(panel);
  }
  async function matches() {
    pageHeading('Matches & Activity', 'Review recent connections and conversation activity.');
    const panel = section('Recent matches', 'Message counts are shown without conversation content');
    const list = checked(await range(db.from('sb_matches').select('id,user_1,user_2,created_at')
      .order('created_at', { ascending: false }), 'matches')).data;
    const counts = list.length ? checked(await db.rpc('sb_admin_message_counts', { match_ids: list.map(match => match.id) })).data : [];
    const byMatch = new Map(counts.map(item => [item.match_id, item.message_count]));
    if (!list.length) empty(panel, 'No matches yet.');
    for (const match of list) {
      const item = row(`${match.user_1}  â†”  ${match.user_2}`, `Matched ${date(match.created_at)} Â· ${match.id}`);
      item.append(node('span', 'admin-pill verified', `${byMatch.get(match.id) || 0} messages`));
      panel.append(item);
    }
    paging(panel, 'matches', list);
    content.append(panel);
  }
  async function banReported(userId) {
    if (!window.confirm('Ban this account? Administrators cannot be banned here.')) return;
    await updateOne('sb_profiles', { is_banned: true }, [['id', userId], ['is_admin', false], ['is_banned', false]]);
    await render();
  }
  async function safety() {
    pageHeading('Safety & Reports', 'Keep your community safe with moderation tools.');
    const panel = section('Safety center', 'Review open reports and member blocks');
    panel.append(tabs([['reports', 'Reports'], ['blocks', 'Blocks']], state.safety, async key => {
      state.safety = key; await render();
    }));
    const reports = state.safety === 'reports';
    let query = db.from(reports ? 'sb_reports' : 'sb_blocks').select('*').order('created_at', { ascending: false });
    if (reports) query = query.eq('status', 'open');
    const list = checked(await range(query, state.safety)).data;
    if (!list.length) empty(panel, reports ? 'No open reports.' : 'No blocks.');
    for (const entry of list) {
      if (reports) {
        const item = row(entry.reason, `Reporter: ${entry.reporter_id} Â· Reported: ${entry.reported_id} Â· ${date(entry.created_at)}`);
        for (const [label, status] of [['Resolve', 'resolved'], ['Dismiss', 'dismissed']]) {
          item.append(button(label, async () => {
            await updateOne('sb_reports', { status }, [['id', entry.id], ['status', 'open']]); await render();
          }, 'admin-button secondary'));
        }
        item.append(button('Ban reported', () => banReported(entry.reported_id), 'admin-button danger'));
        panel.append(item);
      } else {
        const item = row('Blocked profile', `${entry.blocker_id} â†’ ${entry.blocked_id} Â· ${date(entry.created_at)}`);
        item.append(button('Ban blocked user', () => banReported(entry.blocked_id), 'admin-button danger'));
        item.append(button('Remove block', async () => {
          if (!window.confirm('Remove this member-created block?')) return;
          const result = checked(await db.from('sb_blocks').delete().eq('blocker_id', entry.blocker_id)
            .eq('blocked_id', entry.blocked_id).select('*').maybeSingle());
          if (!result.data) throw new Error('This block is no longer available.');
          await render();
        }, 'admin-button secondary'));
        panel.append(item);
      }
    }
    paging(panel, state.safety, list);
    content.append(panel);
  }
  async function render() {
    buildShell();
    const views = { dashboard, users, verifications: () => requests('verification'), matches, safety, deletions: () => requests('deletion') };
    const loading = node('p', 'admin-loading', 'Loadingâ€¦');
    loading.setAttribute('role', 'status');
    content.append(loading);
    const buttons = navigationButtons;
    buttons.forEach(item => { item.disabled = true; });
    try { await views[state.view](); }
    finally {
      loading.remove();
      buttons.forEach(item => { item.disabled = false; });
    }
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
      await render();
    } catch (error) {
      if (actor) showError(error);
      else login(error.message || 'Unable to start the admin portal.');
    }
  }
  start();
}());


/* === ADMIN EARNINGS ($4 CUT), DEPOSITS, PAYOUTS & FREE COINS === */
(function initAdminPayoutsAndEarnings() {
  async function getAdminDb() {
    if (window._sbAdminDb) return window._sbAdminDb;
    const res = await fetch('/api/public-config', { cache: 'no-store' });
    const cfg = await res.json();
    window._sbAdminDb = supabase.createClient(cfg.url, cfg.key, { auth: { storageKey: 'soulbond-admin-session' } });
    return window._sbAdminDb;
  }

  window.adminGiveCoins = async function(userId, coins) {
    const db = await getAdminDb();
    let { data: w } = await db.from('wallets').select('soul_coins').eq('user_id', userId).maybeSingle();
    if (!w) {
      await db.from('wallets').insert({ user_id: userId, soul_coins: coins, withdrawable_usd: 0 });
    } else {
      await db.from('wallets').update({ soul_coins: Number(w.soul_coins || 0) + Number(coins) }).eq('user_id', userId);
    }
  };

  window.approveDeposit = async function(depId, userId, coins) {
    if (!confirm(`Confirm USDT received & credit ${coins} Coins to user?`)) return;
    const db = await getAdminDb();
    await window.adminGiveCoins(userId, coins);
    await db.from('deposit_requests').update({ status: 'approved' }).eq('id', depId);
    alert(`✓ ${coins} Coins credited!`);
    document.getElementById('nav-payouts-earnings')?.click();
  };

  window.markPayoutPaid = async function(id) {
    if (!confirm('Confirm that you have sent the USDT/Payout to this creator?')) return;
    const db = await getAdminDb();
    await db.from('payout_requests').update({ status: 'paid' }).eq('id', id);
    document.getElementById('nav-payouts-earnings')?.click();
  };
  function injectAdminTab() {
    const nav = document.querySelector('aside nav, .admin-sidebar nav, nav');
    const content = document.querySelector('main, .admin-content');
    if (!nav || !content || document.getElementById('nav-payouts-earnings')) return;

    const btn = document.createElement('button');
    btn.id = 'nav-payouts-earnings';
    btn.type = 'button';
    btn.className = nav.querySelector('button')?.className || 'admin-nav-button';
    btn.textContent = '💰 Earnings & Payouts';
    nav.appendChild(btn);

    btn.addEventListener('click', async () => {
      content.innerHTML = '<div style="padding:24px;"><h2>💰 Admin Earnings, Deposits & Free Coins</h2><p>Loading...</p></div>';
      try {
        const db = await getAdminDb();
        const [{ data: gifts }, { data: deposits }, { data: payouts }, { data: users }] = await Promise.all([
          db.from('user_gifts').select('*').order('created_at', { ascending: false }),
          db.from('deposit_requests').select('*').order('created_at', { ascending: false }),
          db.from('payout_requests').select('*').order('created_at', { ascending: false }),
          db.from('sb_profiles').select('id, full_name, email').limit(100)
        ]);

        const totalAdminUsd = (gifts || []).reduce((sum, g) => sum + Number(g.admin_cut_usd || 0), 0);
        const totalCreatorUsd = (gifts || []).reduce((sum, g) => sum + Number(g.creator_earned_usd || 0), 0);
        const userOptions = (users || []).map(u => `<option value="${u.id}">${u.full_name || u.email || u.id}</option>`).join('');

        let html = `
          <div style="padding:24px;max-width:900px;">
            <h2 style="margin-bottom:16px;">💰 Admin Earnings ($4 Cut), Deposits & Payouts</h2>
            <div style="display:flex;gap:16px;flex-wrap:wrap;margin-bottom:24px;">
              <div style="flex:1;min-width:180px;padding:16px;background:#ecfdf5;border:1px solid #10b981;border-radius:12px;">
                <div style="font-size:12px;color:#065f46;">Admin Profit ($4 / $10 Gift)</div>
                <div style="font-size:26px;font-weight:700;color:#059669;">$${totalAdminUsd.toFixed(2)}</div>
              </div>
              <div style="flex:1;min-width:180px;padding:16px;background:#fffbeb;border:1px solid #f59e0b;border-radius:12px;">
                <div style="font-size:12px;color:#92400e;">Creator Earnings ($5 / $10 Gift)</div>
                <div style="font-size:26px;font-weight:700;color:#d97706;">$${totalCreatorUsd.toFixed(2)}</div>
              </div>
            </div>

            <!-- SEND FREE COINS TO ANY USER -->
            <div style="padding:18px;background:#eff6ff;border:1px solid #93c5fd;border-radius:12px;margin-bottom:24px;">
              <h3 style="margin:0 0 10px;font-size:16px;color:#1e3a8a;">🎁 Send Free Bonus Coins to User</h3>
              <div style="display:flex;gap:8px;flex-wrap:wrap;">
                <select id="admin-free-user" style="flex:2;min-width:180px;padding:10px;border-radius:8px;border:1px solid #bfdbfe;background:#fff;">
                  <option value="">-- Select User --</option>
                  ${userOptions}
                </select>
                <input id="admin-free-coins" type="number" value="1000" min="1" placeholder="Coins (e.g. 1000)" style="flex:1;min-width:110px;padding:10px;border-radius:8px;border:1px solid #bfdbfe;" />
                <button id="admin-send-free-btn" type="button" style="padding:10px 18px;border-radius:8px;border:none;background:#2563eb;color:#fff;font-weight:700;cursor:pointer;">+ Send Free Coins</button>
              </div>
            </div>

            <!-- PENDING USDT DEPOSITS -->
            <h3>🪙 User USDT Deposit Requests</h3>
            <div style="display:flex;flex-direction:column;gap:10px;margin:10px 0 24px;">
        `;

        if (!deposits || !deposits.length) {
          html += '<p style="color:#6b7280;">No deposit requests yet.</p>';
        } else {
          for (const d of deposits) {
            html += `
              <div style="padding:14px;background:#fff;border:1px solid #e5e7eb;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <strong>${d.coins_amount} Coins ($${Number(d.amount_usd).toFixed(2)})</strong> via <b>${d.payment_network}</b><br/>
                  <span style="font-size:12px;color:#4b5563;">TxID: <code>${d.tx_id}</code> | Status: <b>${d.status.toUpperCase()}</b></span>
                </div>
                ${d.status === 'pending' ? `<button onclick="window.approveDeposit('${d.id}','${d.user_id}',${d.coins_amount})" style="padding:8px 14px;background:#2563eb;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;">✓ Approve & Add Coins</button>` : '<span style="color:#059669;font-weight:600;">✓ Approved</span>'}
              </div>
            `;
          }
        }

        html += `</div><h3>💸 Creator Withdrawal Requests ($10.00 Minimum)</h3><div style="display:flex;flex-direction:column;gap:10px;margin-top:10px;">`;

        if (!payouts || !payouts.length) {
          html += '<p style="color:#6b7280;">No withdrawal requests yet.</p>';
        } else {
          for (const p of payouts) {
            html += `
              <div style="padding:14px;background:#fff;border:1px solid #e5e7eb;border-radius:10px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
                <div>
                  <strong>$${Number(p.amount_usd).toFixed(2)} USD</strong> via <b>${p.payout_method}</b><br/>
                  <span style="font-size:12px;color:#4b5563;">Account: <code>${p.payout_details}</code> | Status: <b>${p.status.toUpperCase()}</b></span>
                </div>
                ${p.status === 'pending' ? `<button onclick="window.markPayoutPaid('${p.id}')" style="padding:8px 14px;background:#059669;color:#fff;border:none;border-radius:8px;cursor:pointer;font-weight:600;">✓ Mark Paid</button>` : '<span style="color:#059669;font-weight:600;">✓ Paid</span>'}
              </div>
            `;
          }
        }

        html += '</div></div>';
        content.innerHTML = html;

        document.getElementById('admin-send-free-btn').addEventListener('click', async () => {
          const uid = document.getElementById('admin-free-user').value;
          const coins = Number(document.getElementById('admin-free-coins').value);
          if (!uid || coins <= 0) { alert('Select a user and enter valid coins!'); return; }
          await window.adminGiveCoins(uid, coins);
          alert(`🎁 ${coins} Free Coins added to user wallet!`);
        });
      } catch (err) {
        content.innerHTML = `<div style="padding:24px;color:red;">Error: ${err.message}</div>`;
      }
    });
  }

  setInterval(injectAdminTab, 1200);
  setInterval(async () => {
    try {
      const btn = document.getElementById('nav-payouts-earnings');
      if (!btn) return;
      const db = await getAdminDb();
      const [{ count: pCount }, { count: dCount }] = await Promise.all([
        db.from('payout_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
        db.from('deposit_requests').select('*', { count: 'exact', head: true }).eq('status', 'pending')
      ]);
      const totalPending = (pCount || 0) + (dCount || 0);
      btn.textContent = totalPending > 0 ? `💰 Earnings & Payouts (${totalPending})` : '💰 Earnings & Payouts';
      btn.style.color = totalPending > 0 ? '#dc2626' : '';
    } catch (e) {}
  }, 5000);
})();
