// SQL Tips Admin — sign in, write, preview and publish posts.
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js';
import {
  getAuth, onAuthStateChanged, signInWithEmailAndPassword, signOut, sendPasswordResetEmail,
  sendEmailVerification, EmailAuthProvider, reauthenticateWithCredential, updatePassword, connectAuthEmulator,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js';
import {
  getFirestore, collection, doc, getDoc, getDocs, setDoc, deleteDoc, deleteField, query, orderBy,
  serverTimestamp, connectFirestoreEmulator,
} from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js';
import { getStorage, ref, uploadBytesResumable, connectStorageEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js';
import { getFunctions, httpsCallable, connectFunctionsEmulator } from 'https://www.gstatic.com/firebasejs/10.14.1/firebase-functions.js';

import { firebaseConfig, ADMIN_EMAILS, FUNCTIONS_REGION, USE_EMULATORS } from './config.js';
import { SqlCode, Callout } from './editor-tools.js';
import { listAssistantDrafts, makeBanner } from './drafts.js';
import {
  slugify, renderPostPage, wordCount, readingMinutes, plainText, CATEGORIES, istIso, esc,
} from './lib/render.mjs';
import { pageContext, searchEntry } from './lib/site-update.mjs';
import {
  keyFor, firstComment, normaliseKit, autoKitFromBlocks, autoKitFromHtml, renderSlides, slidesPdf,
  withLinkInPost, withLinkInComment, linkTraps, postHtml, POST_LIMIT, SEE_MORE_AT,
  shareIntentUrl, quickPost,
} from './linkedin.js';
import { TLDS } from './linkedin-tlds.js';

// ---------------------------------------------------------------------------
// Firebase
// ---------------------------------------------------------------------------
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const functions = getFunctions(app, FUNCTIONS_REGION);
if (USE_EMULATORS) {
  connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
  connectFirestoreEmulator(db, '127.0.0.1', 8085);
  connectStorageEmulator(storage, '127.0.0.1', 9199);
  connectFunctionsEmulator(functions, '127.0.0.1', 5001);
}
const STORAGE_BASE = USE_EMULATORS ? 'http://127.0.0.1:9199' : 'https://firebasestorage.googleapis.com';
const publishFn = httpsCallable(functions, 'adminPublish', { timeout: 300000 });
const unpublishFn = httpsCallable(functions, 'adminUnpublish', { timeout: 300000 });
const statsFn = httpsCallable(functions, 'adminStats', { timeout: 60000 });
// Bulk: the whole batch is one Hosting release, so it needs the long timeout
const publishManyFn = httpsCallable(functions, 'adminPublishMany', { timeout: 540000 });
const deleteManyFn = httpsCallable(functions, 'adminDeleteMany', { timeout: 540000 });
const unpublishManyFn = httpsCallable(functions, 'adminUnpublishMany', { timeout: 540000 });

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
const $ = id => document.getElementById(id);
const views = ['view-login', 'view-dashboard', 'view-editor', 'view-linkedin', 'view-kit'];
function show(id) {
  for (const v of views) $(v).hidden = v !== id;
  $('app').hidden = id === 'view-login';
  window.scrollTo(0, 0);
}
let toastTimer;
function toast(msg, kind = '') {
  const t = $('toast');
  t.textContent = msg;
  t.className = `toast is-on ${kind}`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.className = 'toast'), 3500);
}
function debounce(fn, ms) {
  let t;
  return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); };
}
function friendlyError(e) {
  const code = (e && e.code) || '';
  const map = {
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/wrong-password': 'Wrong password.',
    'auth/user-not-found': 'No account with that email.',
    'auth/too-many-requests': 'Too many attempts. Wait a few minutes and try again.',
    'auth/requires-recent-login': 'Please sign out and in again, then retry.',
    'auth/weak-password': 'Choose a longer password (at least 10 characters).',
    'permission-denied': 'This account is not allowed to do that.',
    'functions/permission-denied': 'This account is not allowed to publish (is the email verified?).',
  };
  return map[code] || (e && e.message) || String(e);
}
const tsToDate = v => (v && v.toDate ? v.toDate() : v ? new Date(v) : null);
const fmtDate = d => (d ? d.toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' }) : '—');

let siteIndex = [];          // /search-index.json — every published article
async function loadSiteIndex() {
  try {
    const r = await fetch('/search-index.json?t=' + Date.now(), { cache: 'no-store' });
    siteIndex = r.ok ? await r.json() : [];
  } catch { siteIndex = []; }
}

// ---------------------------------------------------------------------------
// Auth
// ---------------------------------------------------------------------------
let currentUser = null;

$('login-form').addEventListener('submit', async e => {
  e.preventDefault();
  $('login-submit').disabled = true;
  $('login-msg').textContent = '';
  try {
    await signInWithEmailAndPassword(auth, $('login-email').value.trim(), $('login-password').value);
  } catch (err) {
    $('login-msg').textContent = friendlyError(err);
  } finally {
    $('login-submit').disabled = false;
  }
});

$('login-forgot').addEventListener('click', async () => {
  const email = $('login-email').value.trim();
  if (!email) { $('login-msg').textContent = 'Enter your email above first.'; return; }
  try {
    await sendPasswordResetEmail(auth, email);
    $('login-msg').textContent = 'If that address has an account, a reset link is on its way.';
  } catch (err) { $('login-msg').textContent = friendlyError(err); }
});

$('logout-btn').addEventListener('click', () => signOut(auth));

onAuthStateChanged(auth, async user => {
  if (!user) { currentUser = null; show('view-login'); return; }
  if (!ADMIN_EMAILS.includes((user.email || '').toLowerCase())) {
    await signOut(auth);
    $('login-msg').textContent = 'This account does not have admin access.';
    return;
  }
  currentUser = user;
  $('verify-banner').hidden = !!user.emailVerified;
  await loadSiteIndex();
  route();
});

$('verify-send').addEventListener('click', async () => {
  try { await sendEmailVerification(currentUser); toast('Verification email sent.'); }
  catch (err) { toast(friendlyError(err), 'is-error'); }
});
$('verify-reload').addEventListener('click', async () => {
  await currentUser.reload();
  await currentUser.getIdToken(true);
  $('verify-banner').hidden = !!auth.currentUser.emailVerified;
  if (!auth.currentUser.emailVerified) toast('Not verified yet: open the link in the email first.');
});

// Account / change password
$('account-btn').addEventListener('click', () => {
  $('account-email').textContent = currentUser.email;
  $('account-msg').textContent = '';
  $('account-form').reset();
  $('account-dialog').showModal();
});
$('account-cancel').addEventListener('click', () => $('account-dialog').close());
$('account-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('account-msg');
  if ($('acc-new').value !== $('acc-new2').value) { msg.textContent = 'The new passwords do not match.'; return; }
  try {
    const cred = EmailAuthProvider.credential(currentUser.email, $('acc-current').value);
    await reauthenticateWithCredential(currentUser, cred);
    await updatePassword(currentUser, $('acc-new').value);
    msg.textContent = 'Password changed.';
    $('account-form').reset();
  } catch (err) { msg.textContent = friendlyError(err); }
});

// Theme
$('theme-toggle').addEventListener('click', () => {
  const dark = document.documentElement.getAttribute('data-theme') === 'dark';
  document.documentElement.setAttribute('data-theme', dark ? 'light' : 'dark');
  try { localStorage.setItem('sqltips-admin-theme', dark ? 'light' : 'dark'); } catch {}
});

// ---------------------------------------------------------------------------
// Routing
// ---------------------------------------------------------------------------
window.addEventListener('hashchange', () => currentUser && route());
async function route() {
  flushKitText();            // LinkedIn edits typed just before leaving
  const h = location.hash || '#/';
  if (h === '#/new') return openEditor(null);
  const m = h.match(/^#\/edit\/([\w-]+)$/);
  if (m) return openEditor(m[1]);
  if (h === '#/linkedin') return openLinkedIn();
  const k = h.match(/^#\/linkedin\/([\w-]+)$/);
  if (k) return openKit(k[1]);
  return openDashboard();
}

// ---------------------------------------------------------------------------
// Dashboard
// ---------------------------------------------------------------------------
let dashPosts = [];
let dashFilter = 'all';

// A deleted writing-assistant draft leaves a small 'dismissed' note behind, so
// it is not offered for review again. Those notes are not posts.
let dismissedDrafts = new Set();
function takePosts(snap) {
  const all = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  dashPosts = all.filter(p => p.status !== 'dismissed');
  dismissedDrafts = new Set(all.filter(p => p.status === 'dismissed').map(p => p.importedFrom));
}

async function openDashboard() {
  show('view-dashboard');
  try { await flushEditor(); } catch {}
  try {
    const snap = await getDocs(query(collection(db, 'posts'), orderBy('updatedAt', 'desc')));
    takePosts(snap);
    const pub = dashPosts.filter(p => p.status === 'published').length;
    $('dash-summary').textContent = `${dashPosts.length} written here (${pub} published) · ${siteIndex.length} articles live on the site`;
  } catch (err) {
    dashPosts = [];
    const notVerified = currentUser && !currentUser.emailVerified;
    $('dash-summary').textContent = notVerified
      ? 'Your drafts are locked until your email address is verified (see the yellow banner above).'
      : `Couldn't load your posts: ${friendlyError(err)}`;
    if (notVerified) $('verify-banner').hidden = false;
  }
  renderDashboard();
  loadAssistantDrafts();
  loadReaders();
  loadShareData();
}

// The LinkedIn kits and what has already been posted, fetched as soon as the
// list is on screen so the Share button can act on the tap itself.
async function loadShareData() {
  try { await loadLinkedInData(); } catch { return; }
  if (!$('view-dashboard').hidden) { renderDashboard(); renderShareNext(); }
}

// ---------------------------------------------------------------------------
// Readers (Google Analytics, through the adminStats function)
// ---------------------------------------------------------------------------
let readersCache = null;     // { at, data }: reused for 5 minutes

async function loadReaders() {
  const panel = $('readers-panel');
  panel.hidden = false;
  if (readersCache && Date.now() - readersCache.at < 5 * 60 * 1000) { renderReaders(readersCache.data); return; }
  $('readers-body').innerHTML = '<p class="muted small">Loading…</p>';
  try {
    const { data } = await statsFn();
    readersCache = { at: Date.now(), data };
    renderReaders(data);
  } catch (err) {
    $('readers-body').innerHTML = `<p class="small muted">Couldn't load reader numbers: ${esc(friendlyError(err))}</p>`;
  }
}

function readersSetup(data, problem) {
  const sa = data.serviceAccount || 'the service account shown in Google Cloud for this project';
  return `
    ${problem ? `<p class="small readers-problem">${esc(problem)}</p>` : ''}
    <p class="small">To show reader numbers here and in the site footer:</p>
    <ol class="small readers-steps">
      <li>In Google Analytics open <strong>Admin → Property access management</strong>, add <code>${esc(sa)}</code> with the <strong>Viewer</strong> role.</li>
      <li>Turn on the <a href="https://console.cloud.google.com/apis/library/analyticsdata.googleapis.com?project=sqltips-a8307" target="_blank" rel="noopener">Google Analytics Data API</a> for the Firebase project.</li>
      <li>Send the <strong>Property ID</strong> (Admin → Property settings) so it can be added to the site.</li>
    </ol>`;
}

function renderReaders(data) {
  const body = $('readers-body');
  if (!data.configured) { body.innerHTML = readersSetup(data); return; }
  if (data.error) { body.innerHTML = readersSetup(data, `Google Analytics said: ${data.error}`); return; }
  const r = data.ranges || {};
  const fmt = n => Number(n || 0).toLocaleString('en-IN');
  const tile = (label, x) => `<div class="readers-tile"><span class="readers-num">${fmt(x && x.users)}</span><span class="small muted">${label}</span><span class="small muted">${fmt(x && x.views)} page views</span></div>`;
  // GA can report /path and /path/ separately; merge them and add titles
  const byUrl = new Map();
  for (const p of data.top || []) {
    const url = p.path.endsWith('/') ? p.path : p.path + '/';
    const cur = byUrl.get(url) || { url, views: 0, users: 0 };
    cur.views += p.views; cur.users += p.users;
    byUrl.set(url, cur);
  }
  const top = [...byUrl.values()].sort((a, b) => b.views - a.views).slice(0, 5);
  body.innerHTML = `
    <div class="readers-tiles">
      ${tile('readers today', r.today)}${tile('last 7 days', r.week)}${tile('last 30 days', r.month)}${tile('all time', r.all)}
    </div>
    ${top.length ? `<h3 class="readers-sub">Most read, last 30 days</h3>
    <ol class="readers-top">${top.map(p => {
      const e = siteIndex.find(x => x.url === p.url);
      return `<li><a href="${esc(p.url)}" target="_blank" rel="noopener">${esc(e ? e.title : p.url)}</a><span class="small muted">${fmt(p.views)} views · ${fmt(p.users)} readers</span></li>`;
    }).join('')}</ol>` : ''}`;
}

// ---------------------------------------------------------------------------
// Drafts from the writing assistant (GitHub branch) -> import as a draft
// ---------------------------------------------------------------------------
let assistantDrafts = [];
const pickedDrafts = new Set();    // paths of the ticked ones

async function loadAssistantDrafts() {
  const box = $('ai-drafts');
  try {
    const imported = new Set(dashPosts.map(p => p.importedFrom).filter(Boolean));
    assistantDrafts = (await listAssistantDrafts()).filter(d => !imported.has(d.path) && !dismissedDrafts.has(d.path));
    for (const path of [...pickedDrafts]) if (!assistantDrafts.some(d => d.path === path)) pickedDrafts.delete(path);
  } catch (err) {
    box.hidden = false;
    $('ai-drafts-count').textContent = '';
    $('ai-drafts-list').innerHTML = `<li class="empty">Couldn't check for new drafts: ${esc(err.message)}</li>`;
    return;
  }
  box.hidden = !assistantDrafts.length;
  $('ai-drafts-count').textContent = assistantDrafts.length ? `(${assistantDrafts.length})` : '';
  const pick = (d, i) => `<label class="post-pick"><input type="checkbox" data-draft="${i}"${pickedDrafts.has(d.path) ? ' checked' : ''} aria-label="Select ${esc(d.title || d.path)}"></label>`;
  const drop = i => `<button class="btn btn-small danger" type="button" data-dismiss="${i}">Delete</button>`;
  $('ai-drafts-list').innerHTML = assistantDrafts.map((d, i) => d.error ? `
    <li class="ai-draft is-bad">${pick(d, i)}<div class="ai-draft-main"><strong>${esc(d.path.split('/').pop())}</strong>
      <span class="small muted">Can't be imported: ${esc(d.error)}</span></div><div class="ai-draft-actions">${drop(i)}</div></li>` : `
    <li class="ai-draft">${pick(d, i)}
      <div class="ai-draft-main">
        <span class="badge">${esc((CATEGORIES[d.category] || {}).label || d.category)}</span>
        <strong>${esc(d.title)}</strong>
        <span class="small muted">${esc(d.description)}</span>
        <span class="small muted">Written ${esc(fmtDate(d.generatedAt ? new Date(d.generatedAt) : null))} · ${wordCount(d.data.blocks)} words · ${readingMinutes(d.data.blocks)} min read</span>
      </div>
      <div class="ai-draft-actions"><button class="btn btn-primary btn-small" type="button" data-import="${i}">Import</button>${drop(i)}</div>
    </li>`).join('');
  renderDraftPicks();
}

function renderDraftPicks() {
  const n = pickedDrafts.size;
  const all = $('drafts-all');
  all.checked = n > 0 && n === assistantDrafts.length;
  all.indeterminate = n > 0 && n < assistantDrafts.length;
  $('drafts-picked').textContent = n ? `${n} selected` : '';
  $('drafts-import').hidden = !assistantDrafts.some(d => !d.error && pickedDrafts.has(d.path));
  $('drafts-delete').hidden = !n;
}

$('drafts-all').addEventListener('change', e => {
  pickedDrafts.clear();
  if (e.target.checked) assistantDrafts.forEach(d => pickedDrafts.add(d.path));
  document.querySelectorAll('#ai-drafts-list [data-draft]').forEach(cb => { cb.checked = e.target.checked; });
  renderDraftPicks();
});
$('ai-drafts-list').addEventListener('change', e => {
  const cb = e.target.closest('[data-draft]');
  if (!cb) return;
  const { path } = assistantDrafts[Number(cb.dataset.draft)];
  if (cb.checked) pickedDrafts.add(path); else pickedDrafts.delete(path);
  renderDraftPicks();
});

// Turns one writing-assistant draft into a normal draft post; returns its id
async function importDraft(d) {
  const slugTaken = siteIndex.some(x => x.url === `/posts/${d.data.category}/${d.data.slug}/`) || dashPosts.some(p => p.slug === d.data.slug);
  const banner = await uploadImage(await makeBanner(d.data.title, d.data.category, d.data.blocks), null, { og: true });
  const ref_ = doc(collection(db, 'posts'));
  await setDoc(ref_, {
    title: d.data.title,
    slug: slugTaken ? `${d.data.slug}-guide` : d.data.slug,
    slugTouched: true,
    category: d.data.category,
    tags: d.data.tags,
    description: d.data.description,
    featured: { ...banner, alt: d.data.title },
    blocksJson: JSON.stringify(d.data.blocks),
    related: d.data.related.filter(u => siteIndex.some(x => x.url === u)),
    status: 'draft',
    dirty: false,
    importedFrom: d.path,
    assistant: { focusKeyword: d.data.focusKeyword, sources: d.data.sources, generatedAt: d.data.generatedAt },
    ...(d.data.linkedin ? { linkedin: d.data.linkedin } : {}),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return ref_.id;
}

let draftsBusy = false;
async function withDrafts(run) {
  if (draftsBusy) return;
  draftsBusy = true;
  $('ai-drafts').classList.add('is-busy');
  try { await run(); } finally {
    draftsBusy = false;
    $('ai-drafts').classList.remove('is-busy');
    $('drafts-progress').textContent = '';
  }
}

async function dismissDrafts(list) {
  if (!list.length) return;
  if (!confirm(`Delete ${list.length === 1 ? 'this draft' : `${list.length} drafts`} from the review list?\n\n${titleLines(list.map(d => ({ title: d.title || d.path.split('/').pop() })))}`)) return;
  await withDrafts(async () => {
    let n = 0;
    try {
      for (const d of list) {
        $('drafts-progress').textContent = `Deleting ${n + 1} of ${list.length}…`;
        await setDoc(doc(collection(db, 'posts')), { status: 'dismissed', importedFrom: d.path, title: d.title || '', updatedAt: serverTimestamp() });
        n++;
      }
      toast(`${n} draft${n === 1 ? '' : 's'} deleted.`, 'is-ok');
    } catch (err) {
      toast(`${n ? `${n} deleted, then it stopped: ` : 'Delete failed: '}${friendlyError(err)}`, 'is-error');
    }
    await openDashboard();
  });
}

const ticked = () => assistantDrafts.filter(d => pickedDrafts.has(d.path));
$('drafts-delete').addEventListener('click', () => dismissDrafts(ticked()));

$('drafts-import').addEventListener('click', () => withDrafts(async () => {
  const list = ticked().filter(d => !d.error);
  let n = 0;
  const failed = [];
  for (const d of list) {
    $('drafts-progress').textContent = `Importing ${n + failed.length + 1} of ${list.length}…`;
    try { await importDraft(d); n++; } catch (err) { failed.push({ title: d.title, error: friendlyError(err) }); }
  }
  reportBatch(n, failed, 'imported');
  await openDashboard();
}));

$('ai-drafts-list').addEventListener('click', async e => {
  const drop = e.target.closest('[data-dismiss]');
  if (drop) { dismissDrafts([assistantDrafts[Number(drop.dataset.dismiss)]]); return; }
  const btn = e.target.closest('[data-import]');
  if (!btn) return;
  const d = assistantDrafts[Number(btn.dataset.import)];
  if (!d || d.error) return;
  btn.disabled = true;
  btn.textContent = 'Importing…';
  try {
    const id = await importDraft(d);
    toast('Imported. Read it through, then publish.', 'is-ok');
    location.hash = `#/edit/${id}`;
  } catch (err) {
    btn.disabled = false;
    btn.textContent = 'Import';
    toast('Import failed: ' + friendlyError(err), 'is-error');
  }
});

// Scoped to the dashboard: the LinkedIn view uses the same .dash-filters class
// for its own chips, which have data-li-filter and their own handler.
document.querySelectorAll('#view-dashboard .dash-filters .chip').forEach(c => c.addEventListener('click', () => {
  document.querySelectorAll('#view-dashboard .dash-filters .chip').forEach(x => x.classList.toggle('is-active', x === c));
  dashFilter = c.dataset.filter;
  selected.clear();              // a tick you can no longer see is a trap
  renderDashboard();
}));
$('dash-search').addEventListener('input', () => renderDashboard());

// What a post's schedule says. Only 'pending' counts as scheduled; a post that
// has gone live has its schedule fields removed by the publish function.
function scheduleOf(p) {
  return {
    at: p.scheduleState === 'pending' ? tsToDate(p.scheduledFor) : null,
    failed: p.scheduleState === 'failed',
    error: p.scheduleError || '',
    failedAt: tsToDate(p.scheduleFailedAt),
  };
}

// The badge and the line under the title for one of our own posts
function dashState(p) {
  const s = scheduleOf(p);
  if (s.at) return { badge: 'Scheduled', kind: 'sched', meta: `Goes live ${fmtIst(s.at)}` };
  if (s.failed) return { badge: 'Schedule failed', kind: 'bad', meta: s.error || 'The scheduled publish did not go through.' };
  if (p.status === 'published') {
    return p.dirty
      ? { badge: 'Unpublished changes', kind: 'warn', meta: `Published ${fmtDate(tsToDate(p.publishedAtTs))}` }
      : { badge: 'Published', kind: 'ok', meta: `Published ${fmtDate(tsToDate(p.publishedAtTs))}` };
  }
  return { badge: 'Draft', kind: '', meta: `Edited ${fmtDate(tsToDate(p.updatedAt))}` };
}

// Where a published post really is: its category can be edited without updating the live page
const liveUrlOf = p => `/posts/${p.publishedCategory || p.category}/${p.publishedSlug || p.slug}/`;

function renderDashboard() {
  const q = $('dash-search').value.trim().toLowerCase();
  const adminUrls = new Set(dashPosts.filter(p => p.status === 'published').map(liveUrlOf));
  const rows = [];
  if (dashFilter !== 'static') {
    for (const p of dashPosts) {
      const st = dashState(p);
      if (dashFilter === 'draft' && p.status === 'published') continue;
      if (dashFilter === 'published' && p.status !== 'published') continue;
      if (dashFilter === 'scheduled' && st.kind !== 'sched' && st.kind !== 'bad') continue;
      rows.push({
        key: p.id, title: p.title || 'Untitled draft', href: `#/edit/${p.id}`, category: p.category,
        meta: st.meta, badge: st.badge, badgeKind: st.kind,
        img: p.featured && p.featured.url,
        live: p.status === 'published' ? liveUrlOf(p) : '',
      });
    }
  }
  if (dashFilter === 'all' || dashFilter === 'static') {
    for (const e of siteIndex) {
      if (adminUrls.has(e.url)) continue;
      rows.push({
        key: e.url, title: e.title, href: e.url, external: true, category: e.category,
        meta: `Published ${e.date}`, badge: 'Existing article', badgeKind: 'muted', img: e.img, live: e.url,
      });
    }
  }
  const list = rows.filter(r => !q || r.title.toLowerCase().includes(q));
  // every row can be ticked; older articles are known by their address
  shownIds = list.map(r => r.key);
  // a post that scrolled out of the filter must not stay selected invisibly
  for (const id of [...selected]) if (!shownIds.includes(id)) selected.delete(id);

  $('post-list').innerHTML = list.length
    ? list.map(r => postRowHtml(r)).join('')
    : '<li class="empty">Nothing here yet. <a href="#/new">Write your first post →</a></li>';
  $('select-bar').hidden = !shownIds.length;
  renderSelection();
}

function postRowHtml(r) {
  const picked = selected.has(r.key);
  const shared = r.live && justShared.has(r.live);
  const actions = `
      <div class="post-row-actions">
        ${r.live ? `<button class="btn btn-small btn-li" type="button" data-share="${esc(r.live)}" title="Open LinkedIn with the post written for this article">
          <span class="li-mark" aria-hidden="true">in</span>${shared ? 'Share again' : 'Share'}
        </button>
        ${shared ? `<button class="btn btn-small" type="button" data-posted="${esc(r.live)}">✓ Mark posted</button>`
          : `<a class="btn btn-small" href="#/linkedin/${esc(keyFor(r.live))}">Kit</a>`}` : ''}
        <button class="btn btn-small danger post-del" type="button" data-delete="${esc(r.key)}" aria-label="Delete ${esc(r.title)}">Delete</button>
      </div>`;
  return `
    <li class="post-item${picked ? ' is-picked' : ''}" data-id="${esc(r.key)}">
      <label class="post-pick"><input type="checkbox" data-pick="${esc(r.key)}"${picked ? ' checked' : ''} aria-label="Select ${esc(r.title)}"></label>
      <a class="post-row" href="${esc(r.href)}"${r.external ? ' target="_blank" rel="noopener"' : ''}>
        <span class="thumb">${r.img ? `<img src="${esc(r.img)}" alt="" loading="lazy">` : ''}</span>
        <span class="post-row-main">
          <span class="post-row-title">${esc(r.title)}</span>
          <span class="post-row-meta">${esc((CATEGORIES[r.category] || {}).label || r.category || '')} · ${esc(r.meta)}</span>
        </span>
        <span class="badge ${r.badgeKind}">${esc(r.badge)}${r.external ? ' ↗' : ''}</span>
      </a>
      ${actions}
    </li>`;
}

// ---------------------------------------------------------------------------
// India Standard Time
//
// Scheduling is always in IST, whatever zone the browser is in, so a time
// typed on a phone abroad still means 8 AM to Indian readers. IST is UTC+5:30
// all year (no daylight saving), so the offset can be written literally.
// ---------------------------------------------------------------------------
const IST = 'Asia/Kolkata';
const IST_OFFSET = '+05:30';
const istDate = (d = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: IST, year: 'numeric', month: '2-digit', day: '2-digit' }).format(d);
const istTime = (d = new Date()) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: IST, hour: '2-digit', minute: '2-digit', hour12: false }).format(d);
// "2026-12-24" + "08:00" -> the instant that is 8 AM in India that day
const istInstant = (date, time) => new Date(`${date}T${time}:00${IST_OFFSET}`);
const fmtIst = d => (d
  ? d.toLocaleString('en-IN', { timeZone: IST, day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit', hour12: true }) + ' IST'
  : '—');

// Calendar arithmetic on the IST date, done in UTC so no zone can shift it
function istDatePlus(days, from = new Date()) {
  const [y, m, d] = istDate(from).split('-').map(Number);
  const n = new Date(Date.UTC(y, m - 1, d + days));
  return `${n.getUTCFullYear()}-${String(n.getUTCMonth() + 1).padStart(2, '0')}-${String(n.getUTCDate()).padStart(2, '0')}`;
}
function istNextWeekday(target) {          // 0 Sunday … 6 Saturday
  const [y, m, d] = istDate().split('-').map(Number);
  const add = (target - new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 7) % 7;
  return istDatePlus(add || 7);
}

// ---------------------------------------------------------------------------
// Selecting posts
// ---------------------------------------------------------------------------
const selected = new Set();        // ticked rows: a post id, or the address of an older article
let shownIds = [];                 // ids currently on screen, in order
let bulkBusy = false;

// what the delete actions need to know about a row
function itemOf(key) {
  const p = dashPosts.find(x => x.id === key);
  if (p) return { id: key, title: p.title || 'Untitled draft', live: p.status === 'published' };
  const e = siteIndex.find(x => x.url === key);
  return e ? { url: key, title: e.title, live: true } : null;
}
// only posts written here can be published, scheduled or unpublished
const pickedPosts = () => shownIds.filter(id => selected.has(id)).map(id => dashPosts.find(p => p.id === id)).filter(Boolean);

function renderSelection() {
  const n = selected.size;
  const all = $('select-all');
  all.checked = n > 0 && n === shownIds.length;
  all.indeterminate = n > 0 && n < shownIds.length;
  $('select-all-label').textContent = all.checked ? 'Clear selection' : 'Select all';
  $('select-count').textContent = shownIds.length ? `${shownIds.length} post${shownIds.length === 1 ? '' : 's'} shown` : '';
  $('bulk-bar').hidden = !n;
  $('bulk-count').textContent = `${n} selected`;
  if (!n) return;
  const picks = pickedPosts();
  const live = picks.filter(p => p.status === 'published').length;
  // older articles can only be deleted from here
  $('bulk-publish').hidden = $('bulk-schedule').hidden = !picks.length;
  const older = n - picks.length;
  if (older && picks.length) $('bulk-count').textContent = `${n} selected (${older} older: delete only)`;
  $('bulk-publish').textContent = live === picks.length && live ? 'Update live' : live ? 'Publish / update' : 'Publish';
  $('bulk-unpublish').hidden = !live;
}

function togglePick(id, on) {
  if (on) selected.add(id); else selected.delete(id);
  const li = document.querySelector(`.post-item[data-id="${CSS.escape(id)}"]`);
  if (li) li.classList.toggle('is-picked', on);
  renderSelection();
}

function clearPicks() {
  selected.clear();
  document.querySelectorAll('#post-list [data-pick]').forEach(cb => { cb.checked = false; });
  document.querySelectorAll('#post-list .post-item').forEach(li => li.classList.remove('is-picked'));
  renderSelection();
}

$('select-all').addEventListener('change', e => {
  if (e.target.checked) shownIds.forEach(id => selected.add(id)); else selected.clear();
  document.querySelectorAll('#post-list [data-pick]').forEach(cb => {
    cb.checked = selected.has(cb.dataset.pick);
    cb.closest('.post-item').classList.toggle('is-picked', cb.checked);
  });
  renderSelection();
});

$('post-list').addEventListener('change', e => {
  const cb = e.target.closest('[data-pick]');
  if (cb) togglePick(cb.dataset.pick, cb.checked);
});

$('post-list').addEventListener('click', e => {
  const del = e.target.closest('[data-delete]');
  if (del) { const item = itemOf(del.dataset.delete); if (item) deleteFromList([item]); return; }
  const share = e.target.closest('[data-share]');
  if (share) { shareNow(share.dataset.share); return; }
  const posted = e.target.closest('[data-posted]');
  if (posted) { markShared(posted.dataset.posted, posted); }
});

// ---------------------------------------------------------------------------
// Bulk actions
// ---------------------------------------------------------------------------
function bulkState(busy, note) {
  bulkBusy = busy;
  $('bulk-bar').classList.toggle('is-busy', busy);
  $('bulk-progress').hidden = !note;
  $('bulk-progress').textContent = note || '';
}

// adminPublishMany takes up to 25 at a time (one release each)
function chunk(list, size = 25) {
  const out = [];
  for (let i = 0; i < list.length; i += size) out.push(list.slice(i, i + size));
  return out;
}

// Titles for a confirm box, which cannot scroll on a phone
function titleLines(list, max = 10) {
  list = [...list].sort((a, b) => !!b.live - !!a.live);      // live ones are never in the "and more"
  const lines = list.slice(0, max).map(p => `• ${p.title || 'Untitled draft'}${p.live ? '  (live)' : ''}`);
  if (list.length > max) lines.push(`…and ${list.length - max} more`);
  return lines.join('\n');
}

// Reports what came back from a batch: every failure, by title, not a count
function reportBatch(done, failed, verb) {
  if (failed.length) {
    const lines = failed.map(f => `• ${f.title || f.id}: ${f.error}`).join('\n');
    toast(`${done} ${verb}, ${failed.length} could not be.`, 'is-error');
    alert(`${failed.length} post${failed.length === 1 ? ' was' : 's were'} not ${verb}:\n\n${lines}`);
  } else {
    toast(`${done} post${done === 1 ? '' : 's'} ${verb}.`, 'is-ok');
  }
}

$('bulk-publish').addEventListener('click', async () => {
  if (bulkBusy) return;
  const picks = pickedPosts();
  if (!picks.length) return;
  if (!auth.currentUser.emailVerified) { toast('Verify your email first (see the banner at the top).', 'is-error'); return; }
  const live = picks.filter(p => p.status === 'published').length;
  const what = titleLines(picks);
  if (!confirm(`Put ${picks.length} post${picks.length === 1 ? '' : 's'} on sqltips.in now?\n\n${what}` +
    (live ? `\n\n${live} of them ${live === 1 ? 'is' : 'are'} already live and will be updated.` : ''))) return;

  const batches = chunk(picks.map(p => p.id));
  let done = 0;
  const failed = [];
  bulkState(true, '');
  try {
    for (let i = 0; i < batches.length; i++) {
      bulkState(true, batches.length > 1
        ? `Publishing group ${i + 1} of ${batches.length}… each group is one release and takes about a minute.`
        : `Publishing ${picks.length} post${picks.length === 1 ? '' : 's'}… building the pages and updating the site (about a minute).`);
      const { data } = await publishManyFn({ ids: batches[i] });
      done += (data.published || []).length;
      failed.push(...(data.failed || []));
    }
    reportBatch(done, failed, 'published');
  } catch (err) {
    toast(`${done ? `${done} published, then it stopped: ` : 'Publishing failed: '}${friendlyError(err)}`, 'is-error');
  } finally {
    bulkState(false, '');
    clearPicks();
    await loadSiteIndex();
    await openDashboard();
  }
});

$('bulk-unpublish').addEventListener('click', async () => {
  if (bulkBusy) return;
  const picks = pickedPosts().filter(p => p.status === 'published');
  if (!picks.length) return;
  if (!auth.currentUser.emailVerified) { toast('Verify your email first (see the banner at the top).', 'is-error'); return; }
  const what = titleLines(picks);
  if (!confirm(`Take ${picks.length} post${picks.length === 1 ? '' : 's'} off sqltips.in?\n\n${what}\n\nThey stay here as drafts, so nothing is lost.`)) return;
  let done = 0;
  const failed = [];
  try {
    const batches = chunk(picks.map(p => p.id));
    for (let i = 0; i < batches.length; i++) {
      bulkState(true, `Taking them off the site…${batches.length > 1 ? ` group ${i + 1} of ${batches.length}` : ''}`);
      const { data } = await unpublishManyFn({ ids: batches[i] });
      done += (data.unpublished || []).length;
      failed.push(...(data.failed || []));
    }
    reportBatch(done, failed, 'taken off the site');
  } catch (err) {
    toast(`${done ? `${done} taken off the site, then it stopped: ` : 'Unpublish failed: '}${friendlyError(err)}`, 'is-error');
  } finally {
    bulkState(false, '');
    clearPicks();
    await loadSiteIndex();
    await openDashboard();
  }
});

// Deleting is permanent. The server takes live posts off the site first and
// deletes the stored text only once that has worked. Returns what was deleted,
// or null when the admin said no.
async function deleteItems(items, onProgress) {
  if (!auth.currentUser.emailVerified) { toast('Verify your email first (see the banner at the top).', 'is-error'); return null; }
  const n = items.length;
  const live = items.filter(x => x.live).length;
  const text = `Delete ${n === 1 ? 'this post' : `${n} posts`} for good?\n\n${titleLines(items)}\n\n`
    + (live ? `${n === 1 ? 'It is' : `${live} of them ${live === 1 ? 'is' : 'are'}`} live on sqltips.in and will be removed from the site.\n\n` : '')
    + 'This cannot be undone.';
  if (live > 1) {
    const typed = prompt(`${text}\n\nType DELETE to go ahead.`);
    if (typed === null) return null;
    if (typed.trim().toUpperCase() !== 'DELETE') { toast('Nothing was deleted: the word did not match.'); return null; }
  } else if (!confirm(text)) return null;

  const deleted = [];
  const failed = [];
  const batches = chunk(items);
  try {
    for (let i = 0; i < batches.length; i++) {
      onProgress(`Deleting${batches.length > 1 ? ` group ${i + 1} of ${batches.length}` : ''}…${live ? ' updating the site takes about a minute.' : ''}`);
      const { data } = await deleteManyFn({
        ids: batches[i].filter(x => x.id).map(x => x.id),
        urls: batches[i].filter(x => x.url).map(x => x.url),
      });
      deleted.push(...(data.deleted || []));
      failed.push(...(data.failed || []));
    }
    reportBatch(deleted.length, failed, 'deleted');
  } catch (err) {
    toast(`${deleted.length ? `${deleted.length} deleted, then it stopped: ` : 'Delete failed: '}${friendlyError(err)}`, 'is-error');
  }
  return deleted;
}

async function deleteFromList(items) {
  if (bulkBusy || !items.length) return;
  bulkBusy = true;
  $('post-list').classList.add('is-busy');
  try {
    const deleted = await deleteItems(items, note => { bulkState(true, note); toast(note); });
    if (!deleted) return;
    clearPicks();
    await loadSiteIndex();
    await openDashboard();
  } finally {
    bulkState(false, '');
    $('post-list').classList.remove('is-busy');
  }
}

$('bulk-delete').addEventListener('click', () =>
  deleteFromList(shownIds.filter(k => selected.has(k)).map(itemOf).filter(Boolean)));

$('bulk-clear').addEventListener('click', clearPicks);

// ---------------------------------------------------------------------------
// Scheduling
//
// Writing scheduledFor + scheduleState 'pending' is all the admin does; the
// publishScheduled function picks the post up within five minutes of its time,
// whether or not this page is open.
// ---------------------------------------------------------------------------
let schedTargets = [];             // the posts the open dialog is about

function openScheduleDialog(posts, { from } = {}) {
  schedTargets = posts;
  const many = posts.length > 1;
  $('schedule-heading').textContent = many ? `Schedule ${posts.length} posts` : 'Schedule publishing';
  $('schedule-what').textContent = many
    ? posts.map(p => p.title || 'Untitled draft').join(' · ')
    : (posts[0].title || 'Untitled draft');
  $('sched-stagger').hidden = !many;
  $('schedule-msg').textContent = '';
  const current = posts.length === 1 ? scheduleOf(posts[0]).at : null;
  $('sched-date').value = current ? istDate(current) : istDatePlus(1);
  $('sched-time').value = current ? istTime(current) : '08:00';
  $('sched-date').min = istDate();
  $('schedule-save').textContent = current ? 'Move it' : 'Schedule';
  $('schedule-dialog').returnValue = '';
  $('schedule-dialog').showModal();
  schedFrom = from || 'dashboard';
}
let schedFrom = 'dashboard';

document.querySelectorAll('[data-preset]').forEach(b => b.addEventListener('click', () => {
  const map = {
    'tomorrow-8': [istDatePlus(1), '08:00'],
    'tomorrow-18': [istDatePlus(1), '18:00'],
    'next-tue-8': [istNextWeekday(2), '08:00'],
  };
  const [d, t] = map[b.dataset.preset];
  $('sched-date').value = d;
  $('sched-time').value = t;
  $('schedule-msg').textContent = '';
}));

$('schedule-cancel').addEventListener('click', () => $('schedule-dialog').close());

$('schedule-form').addEventListener('submit', async e => {
  e.preventDefault();
  const msg = $('schedule-msg');
  const date = $('sched-date').value;
  const time = $('sched-time').value;
  if (!date || !time) { msg.textContent = 'Pick a date and a time.'; return; }
  const when = istInstant(date, time);
  if (isNaN(when)) { msg.textContent = "That date and time couldn't be read."; return; }
  if (when.getTime() < Date.now() + 60000) { msg.textContent = 'Pick a time at least a minute from now.'; return; }

  const spread = schedTargets.length > 1 && $('sched-spread').checked;
  $('schedule-save').disabled = true;
  msg.textContent = 'Saving…';
  try {
    let i = 0;
    for (const p of schedTargets) {
      const at = spread ? new Date(when.getTime() + i * 86400000) : when;
      await setDoc(doc(db, 'posts', p.id), {
        scheduledFor: at, scheduleState: 'pending',
        scheduleError: deleteField(), scheduleFailedAt: deleteField(),
        updatedAt: serverTimestamp(),
      }, { merge: true });
      // keep the copy in memory in step, so the list redraws correctly
      Object.assign(p, { scheduledFor: at, scheduleState: 'pending', scheduleError: '', scheduleFailedAt: null });
      if (post && post.id === p.id) Object.assign(post, { scheduledFor: at, scheduleState: 'pending' });
      i++;
    }
    $('schedule-dialog').close();
    const last = spread ? new Date(when.getTime() + (schedTargets.length - 1) * 86400000) : when;
    toast(schedTargets.length === 1
      ? `Scheduled for ${fmtIst(when)}.`
      : spread ? `${schedTargets.length} posts scheduled, ${fmtIst(when)} to ${fmtIst(last)}.`
        : `${schedTargets.length} posts scheduled for ${fmtIst(when)}.`, 'is-ok');
    if (schedFrom === 'editor') renderStatus();
    else { clearPicks(); renderDashboard(); }
  } catch (err) {
    msg.textContent = 'Could not save the schedule: ' + friendlyError(err);
  } finally {
    $('schedule-save').disabled = false;
  }
});

async function unschedule(p) {
  await setDoc(doc(db, 'posts', p.id), {
    scheduledFor: deleteField(), scheduleState: deleteField(),
    scheduleError: deleteField(), scheduleFailedAt: deleteField(),
    updatedAt: serverTimestamp(),
  }, { merge: true });
  delete p.scheduledFor; delete p.scheduleState; delete p.scheduleError; delete p.scheduleFailedAt;
}

$('bulk-schedule').addEventListener('click', () => {
  if (bulkBusy) return;
  const picks = pickedPosts();
  if (!picks.length) return;
  if (!auth.currentUser.emailVerified) { toast('Verify your email first (see the banner at the top).', 'is-error'); return; }
  openScheduleDialog(picks, { from: 'dashboard' });
});

// ---------------------------------------------------------------------------
// One-tap LinkedIn share
//
// The handler must do its work inside the tap: a window.open after an await is
// treated as a pop-up and blocked, and Safari drops clipboard permission the
// same way. So the text is built from data already in memory — never fetched.
// ---------------------------------------------------------------------------
const justShared = new Set();      // live URLs shared in this session, so the row can offer "Mark posted"

// Sharing can be started from the dashboard or from the LinkedIn list; redraw
// whichever one the admin is actually looking at.
function refreshLists() {
  if (!$('view-dashboard').hidden) { renderDashboard(); renderShareNext(); }
  if (!$('view-linkedin').hidden) renderLinkedIn();
}

function shareTextFor(url) {
  const entry = siteIndex.find(e => e.url === url);
  if (!entry) return '';
  const saved = liSaved[keyFor(url)] || {};
  // what you edited in the kit wins; then the written kit; then a short draft
  // built from the article's own title and description
  let text = typeof saved.post === 'string' && saved.post.trim() ? saved.post : '';
  if (!text) {
    const { kit: written } = kitSourceFor(entry);
    text = (written && written.post) || quickPost(entry);
  }
  // one box, one paste: the article link goes in the post itself
  return withLinkInPost(text, url);
}

function shareNow(url) {
  const text = shareTextFor(url);
  if (!text) { toast('That article is not on the live site.', 'is-error'); return; }
  let copied = true;
  try { writePostClipboard(text).catch(() => {}); } catch { copied = false; }
  const win = window.open(shareIntentUrl(text), '_blank', 'noopener');
  justShared.add(url);
  if (!win) {
    toast(copied ? 'Your browser blocked the new tab. The post is on your clipboard: open LinkedIn and paste.' : 'Your browser blocked the new tab. Open the kit instead.', 'is-error');
  } else {
    toast('LinkedIn opened with the post ready. It is on your clipboard too.', 'is-ok');
  }
  refreshLists();
}

async function markShared(url, btn) {
  const key = keyFor(url);
  btn.disabled = true;
  try {
    await setDoc(doc(db, 'linkedin', key), { postedAt: serverTimestamp() }, { merge: true });
    liSaved[key] = { ...(liSaved[key] || {}), postedAt: new Date() };
    justShared.delete(url);
    toast('Marked as posted.', 'is-ok');
    refreshLists();
  } catch (err) {
    btn.disabled = false;
    toast("Couldn't save that: " + friendlyError(err), 'is-error');
  }
}

// The one article to share today: the oldest live one not posted yet
function renderShareNext() {
  const box = $('share-next');
  const next = siteIndex.find(e => !(liSaved[keyFor(e.url)] || {}).postedAt);
  box.hidden = !next;
  if (!next) return;
  $('share-next-title').textContent = next.title;
  const left = siteIndex.filter(e => !(liSaved[keyFor(e.url)] || {}).postedAt).length;
  $('share-next-meta').textContent = `${left} of ${siteIndex.length} articles still to share`;
  $('share-next-btn').dataset.share = next.url;
  $('share-next-kit').href = `#/linkedin/${keyFor(next.url)}`;
}

$('share-next-btn').addEventListener('click', e => {
  const url = e.currentTarget.dataset.share;
  if (url) shareNow(url);
});

// ---------------------------------------------------------------------------
// Editor
// ---------------------------------------------------------------------------
let editor = null;
let post = null;           // current Firestore doc data (+ id)
let dirty = false;
let saving = null;

// Editor content: blocksJson (current) or blocks (drafts saved before the change)
function readBlocks(data) {
  if (typeof data.blocksJson === 'string') {
    try { return JSON.parse(data.blocksJson); } catch { return []; }
  }
  return Array.isArray(data.blocks) ? data.blocks : [];
}

function blankPost() {
  return {
    id: doc(collection(db, 'posts')).id,
    title: '', slug: '', category: 'sql', tags: [], description: '',
    featured: null, blocks: [], related: [], status: 'draft',
  };
}

async function openEditor(id) {
  await flushEditor();
  show('view-editor');
  $('publish-msg').textContent = '';
  if (id) {
    const snap = await getDoc(doc(db, 'posts', id));
    if (!snap.exists()) { toast('That post no longer exists.', 'is-error'); location.hash = '#/'; return; }
    post = { id, ...snap.data() };
    post.blocks = readBlocks(post);
  } else {
    post = blankPost();
    history.replaceState(null, '', `#/edit/${post.id}`);
  }
  dirty = false;
  fillForm();
  await mountEditor(post.blocks || []);
  updateDerived();
  $('save-state').textContent = id ? `Saved ${fmtTime(tsToDate(post.updatedAt))}` : 'Not saved yet';
}

const fmtTime = d => (d ? d.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }) : '');

function fillForm() {
  $('f-title').value = post.title || '';
  autoGrow($('f-title'));
  $('f-slug').value = post.slug || '';
  $('f-category').value = post.category || 'sql';
  $('f-description').value = post.description || '';
  $('f-featured-alt').value = (post.featured && post.featured.alt) || '';
  const published = post.status === 'published';
  $('f-slug').readOnly = published;
  $('slug-lock').hidden = !published;
  renderTags();
  renderFeatured();
  renderRelated();
  renderStatus();
  renderAssistant();
}

function renderAssistant() {
  const a = post.assistant;
  $('assistant-panel').hidden = !a;
  if (!a) return;
  $('assistant-keyword').textContent = a.focusKeyword || '—';
  $('assistant-sources').innerHTML = (a.sources || []).map(s => {
    const url = typeof s === 'string' ? s : s.url;
    const title = typeof s === 'string' ? s : (s.title || s.url);
    return /^https?:\/\//.test(url || '') ? `<li><a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(title)}</a></li>` : '';
  }).join('') || '<li class="muted">No sources listed.</li>';
}

function renderStatus() {
  const published = post.status === 'published';
  const badge = $('status-badge');
  badge.textContent = published ? (post.dirty || dirty ? 'Published · unpublished changes' : 'Published') : 'Draft';
  badge.className = `status-badge ${published ? (post.dirty || dirty ? 'warn' : 'ok') : ''}`;
  $('btn-publish').textContent = published ? 'Update live post' : 'Publish';
  $('btn-unpublish').hidden = !published;
  $('btn-delete').textContent = published ? 'Delete post' : 'Delete draft';
  const link = $('live-link');
  link.hidden = !published;
  if (published) link.href = `/posts/${post.category}/${post.slug}/`;
  $('li-panel-btn').hidden = !published;
  $('li-panel-share').hidden = !published;
  $('li-panel-text').textContent = published
    ? 'One tap opens LinkedIn with the post already written. The kit also has the carousel PDF and the first comment.'
    : 'Publish the post first, then share it on LinkedIn.';
  if (published) {
    // the live URL, found by slug (locked after publishing), not by the
    // editable category field
    const live = siteIndex.find(e => e.url.endsWith(`/${post.slug}/`));
    const url = live ? live.url : `/posts/${post.category}/${post.slug}/`;
    $('li-panel-btn').href = `#/linkedin/${keyFor(url)}`;
    $('li-panel-share').dataset.share = url;
  }
  renderSchedulePanel();
}

// The Schedule panel in the editor sidebar
function renderSchedulePanel() {
  const s = scheduleOf(post);
  const panel = $('schedule-panel');
  const state = $('schedule-state');
  panel.classList.toggle('is-set', !!s.at);
  $('btn-unschedule').hidden = !s.at;
  if (s.at) {
    state.innerHTML = `Goes live by itself on <strong>${esc(fmtIst(s.at))}</strong>.`
      + (post.status === 'published' ? ' The live post will be updated then.' : '');
    $('btn-schedule').textContent = 'Change the time\u2026';
  } else if (s.failed) {
    state.innerHTML = `<span class="readers-problem">The scheduled publish did not go through: ${esc(s.error || 'unknown reason')}</span>`;
    $('btn-schedule').textContent = 'Schedule again\u2026';
  } else {
    state.textContent = post.status === 'published'
      ? 'Not scheduled. Use this to send an update out at a set time.'
      : 'Not scheduled. It stays a draft until you publish it.';
    $('btn-schedule').textContent = 'Schedule publishing\u2026';
  }
}

$('btn-schedule').addEventListener('click', async () => {
  if (!post) return;
  if (!auth.currentUser.emailVerified) { $('publish-msg').textContent = 'Verify your email first (see the banner at the top).'; return; }
  await save(false);               // the scheduled publish reads the saved draft, not the screen
  openScheduleDialog([post], { from: 'editor' });
});

$('btn-unschedule').addEventListener('click', async () => {
  if (!post || !confirm('Cancel the schedule? The post stays as it is and nothing goes live.')) return;
  try {
    await unschedule(post);
    renderStatus();
    toast('Schedule cancelled.');
  } catch (err) { toast("Couldn't cancel it: " + friendlyError(err), 'is-error'); }
});

$('li-panel-share').addEventListener('click', e => {
  const url = e.currentTarget.dataset.share;
  if (url) shareNow(url);
});

async function mountEditor(blocks) {
  if (editor) { try { await editor.isReady; editor.destroy(); } catch {} editor = null; }
  $('editorjs').innerHTML = '';
  editor = new window.EditorJS({
    holder: 'editorjs',
    placeholder: 'Start writing… press Tab or click + for headings, code, images, tables and callouts',
    autofocus: !blocks.length && !!post.title,
    inlineToolbar: ['bold', 'italic', 'link', 'inlineCode', 'marker'],
    data: { blocks },
    tools: {
      header: { class: window.Header, inlineToolbar: ['link', 'italic'], config: { levels: [2, 3, 4], defaultLevel: 2, placeholder: 'Section heading' } },
      list: { class: window.EditorjsList, inlineToolbar: true, config: { defaultStyle: 'unordered' } },
      sqlcode: { class: SqlCode },
      image: {
        class: window.ImageTool,
        config: {
          captionPlaceholder: 'Caption, also used as the image description',
          uploader: {
            uploadByFile: async file => ({ success: 1, file: await uploadImage(file) }),
            uploadByUrl: async url => ({ success: 1, file: await uploadImage(await (await fetch(url)).blob()) }),
          },
        },
      },
      table: { class: window.Table, inlineToolbar: true, config: { rows: 3, cols: 3, withHeadings: true } },
      callout: { class: Callout, inlineToolbar: true },
      quote: { class: window.Quote, inlineToolbar: true, config: { quotePlaceholder: 'Quote', captionPlaceholder: 'Who said it (optional)' } },
      delimiter: window.Delimiter,
      embed: { class: window.Embed, config: { services: { youtube: true, vimeo: true } } },
      inlineCode: { class: window.InlineCode, shortcut: 'CMD+SHIFT+M' },
      marker: { class: window.Marker, shortcut: 'CMD+SHIFT+H' },
    },
    onChange: () => markDirty(),
  });
  await editor.isReady;
}

function markDirty() {
  if (!post) return;             // being deleted
  dirty = true;
  $('save-state').textContent = 'Unsaved changes…';
  renderStatus();
  autosave();
  derivedSoon();
}
const autosave = debounce(() => save(false), 2000);
const derivedSoon = debounce(() => updateDerived(), 400);

// Editor.js only gets its API methods once it is ready; switching posts
// quickly can call in between
const editorReady = () => !!editor && typeof editor.save === 'function';

async function collect() {
  const out = editorReady() ? await editor.save() : { blocks: post.blocks || [] };
  post.blocks = out.blocks;
  post.title = $('f-title').value.trim();
  post.slug = slugify($('f-slug').value || post.title);
  post.category = $('f-category').value;
  post.description = $('f-description').value.trim();
  if (post.featured) post.featured.alt = $('f-featured-alt').value.trim();
  return post;
}

async function save(manual) {
  if (!post) return;
  if (saving) await saving;
  saving = (async () => {
    await collect();
    if (!post.title && !post.blocks.length && !post.featured) return; // nothing to keep yet
    const data = {
      title: post.title, slug: post.slug, category: post.category, tags: post.tags || [],
      description: post.description, featured: post.featured || null,
      // Firestore can't store arrays inside arrays (table rows/cells), so the
      // editor content is kept as one JSON string
      blocksJson: JSON.stringify(post.blocks || []),
      blocks: deleteField(),
      related: post.related || [],
      // only the publish function changes the status of a saved post: a scheduled
      // one may have gone live since this page was opened
      ...(post.createdAt ? {} : { status: 'draft' }),
      slugTouched: !!post.slugTouched,
      dirty: post.status === 'published',
      updatedAt: serverTimestamp(),
      ...(post.createdAt ? {} : { createdAt: serverTimestamp() }),
    };
    try {
      await setDoc(doc(db, 'posts', post.id), data, { merge: true });
      post.createdAt = post.createdAt || true;
      post.dirty = data.dirty;
      dirty = false;
      $('save-state').textContent = `Saved ${fmtTime(new Date())}`;
      if (manual) toast('Draft saved.');
    } catch (err) {
      $('save-state').textContent = 'Not saved';
      toast('Could not save: ' + friendlyError(err), 'is-error');
    }
    renderStatus();
  })();
  await saving;
  saving = null;
}

async function flushEditor() {
  if (post && dirty) await save(false);
}
window.addEventListener('beforeunload', e => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

// Fields
function autoGrow(t) { t.style.height = 'auto'; t.style.height = t.scrollHeight + 'px'; }
$('f-title').addEventListener('input', e => {
  autoGrow(e.target);
  if (post.status !== 'published' && (!post.slugTouched)) $('f-slug').value = slugify(e.target.value);
  markDirty();
});
$('f-title').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); editor && editor.focus(); } });
$('f-slug').addEventListener('input', () => { post.slugTouched = true; markDirty(); });
$('f-slug').addEventListener('blur', e => { e.target.value = slugify(e.target.value); });
$('f-category').addEventListener('change', markDirty);
$('f-description').addEventListener('input', markDirty);
$('f-featured-alt').addEventListener('input', markDirty);

// Tags
function renderTags() {
  const box = $('tags');
  box.querySelectorAll('.tag').forEach(t => t.remove());
  for (const t of post.tags || []) {
    const s = document.createElement('span');
    s.className = 'tag';
    s.innerHTML = `${esc(t)}<button type="button" aria-label="Remove tag ${esc(t)}">×</button>`;
    s.querySelector('button').addEventListener('click', () => { post.tags = post.tags.filter(x => x !== t); renderTags(); markDirty(); });
    box.insertBefore(s, $('f-tag'));
  }
}
$('f-tag').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ',') return;
  e.preventDefault();
  const v = e.target.value.trim().toLowerCase().replace(/,/g, '');
  if (v && !(post.tags || []).includes(v) && (post.tags || []).length < 8) {
    post.tags = [...(post.tags || []), v];
    renderTags();
    markDirty();
  }
  e.target.value = '';
});

// ---------------------------------------------------------------------------
// Images: resized in the browser to WebP (300 / 768 / 1200 / 1600 px wide)
// and uploaded to Cloud Storage, so pages get a proper srcset.
// ---------------------------------------------------------------------------
const WIDTHS = [300, 768, 1200, 1600];

async function uploadImage(file, onProgress, { og = false } = {}) {
  if (!file || !/^image\//.test(file.type)) throw new Error('Please choose an image file.');
  if (file.size > 20 * 1024 * 1024) throw new Error('That image is over 20 MB.');
  const bitmap = await createImageBitmap(file);
  const now = new Date();
  const folder = `uploads/${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  const base = (slugify((file.name || 'image').replace(/\.[^.]+$/, '')) || 'image').slice(0, 50) + '-' + Math.random().toString(36).slice(2, 7);
  const widths = WIDTHS.filter(w => w < bitmap.width).concat(bitmap.width <= 1600 ? [bitmap.width] : []);
  const variants = [];
  let done = 0;
  for (const w of [...new Set(widths)]) {
    const h = Math.round(bitmap.height * (w / bitmap.width));
    const canvas = document.createElement('canvas');
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext('2d');
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(bitmap, 0, 0, w, h);
    const blob = await new Promise(r => canvas.toBlob(r, 'image/webp', 0.82));
    const path = `${folder}/${base}-${w}.webp`;
    await new Promise((resolve, reject) => {
      const task = uploadBytesResumable(ref(storage, path), blob, { contentType: 'image/webp', cacheControl: 'public, max-age=31536000, immutable' });
      task.on('state_changed', s => onProgress && onProgress((done + s.bytesTransferred / s.totalBytes) / widths.length), reject, resolve);
    });
    done++;
    variants.push({ w, h, url: `${STORAGE_BASE}/v0/b/${firebaseConfig.storageBucket}/o/${encodeURIComponent(path)}?alt=media` });
  }
  // main src: the 1200 version (or the largest under it)
  const main = variants.filter(v => v.w <= 1200).pop() || variants[0];
  const result = { url: main.url, width: main.w, height: main.h, variants: variants.map(v => ({ url: v.url, w: v.w })) };
  if (!og) return result;
  // feature photos also get a JPEG of the same size for link previews:
  // LinkedIn often shows no photo for WebP
  const jw = main.w, jh = main.h;
  const jc = document.createElement('canvas');
  jc.width = jw; jc.height = jh;
  const jctx = jc.getContext('2d');
  jctx.fillStyle = '#ffffff';                 // JPEG has no transparency
  jctx.fillRect(0, 0, jw, jh);
  jctx.imageSmoothingQuality = 'high';
  jctx.drawImage(bitmap, 0, 0, jw, jh);
  const jpeg = await new Promise(r => jc.toBlob(r, 'image/jpeg', 0.86));
  const ogPath = `${folder}/${base}-og.jpg`;
  await new Promise((resolve, reject) => {
    const task = uploadBytesResumable(ref(storage, ogPath), jpeg, { contentType: 'image/jpeg', cacheControl: 'public, max-age=31536000, immutable' });
    task.on('state_changed', null, reject, resolve);
  });
  result.ogUrl = `${STORAGE_BASE}/v0/b/${firebaseConfig.storageBucket}/o/${encodeURIComponent(ogPath)}?alt=media`;
  return result;
}

function renderFeatured() {
  const f = post.featured;
  $('featured-img').hidden = !f;
  $('featured-actions').hidden = !f;
  $('featured-empty').hidden = !!f;
  if (f) { $('featured-img').src = f.url; $('featured-img').alt = f.alt || ''; }
}
async function setFeatured(file) {
  const bar = $('featured-progress');
  bar.hidden = false;
  try {
    const img = await uploadImage(file, p => (bar.firstElementChild.style.width = Math.round(p * 100) + '%'), { og: true });
    post.featured = { ...img, alt: $('f-featured-alt').value.trim() };
    renderFeatured();
    markDirty();
    if (!$('f-featured-alt').value) $('f-featured-alt').focus();
  } catch (err) {
    toast(friendlyError(err), 'is-error');
  } finally {
    bar.hidden = true;
    bar.firstElementChild.style.width = '0';
  }
}
$('featured-drop').addEventListener('click', e => { if (!e.target.closest('button')) $('featured-file').click(); });
$('featured-drop').addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); $('featured-file').click(); } });
$('featured-change').addEventListener('click', () => $('featured-file').click());
// Draws a cover from the current title, category and first code example
// (series parts get the dark "PART 06" design) and uses it as the feature photo
document.querySelectorAll('[data-generate-cover]').forEach(btn => btn.addEventListener('click', async e => {
  e.stopPropagation();
  const title = $('f-title').value.trim();
  if (!title) { toast('Add a title first: the cover is drawn from it.'); $('f-title').focus(); return; }
  if (post.featured && !confirm('Replace the current feature photo with a generated cover?')) return;
  btn.disabled = true;
  try {
    const blocks = editorReady() ? (await editor.save()).blocks : post.blocks || [];
    const file = await makeBanner(title, $('f-category').value, blocks);
    await setFeatured(file);
    if (!$('f-featured-alt').value.trim()) { $('f-featured-alt').value = title; markDirty(); }
  } catch (err) {
    toast('Could not make the cover: ' + friendlyError(err), 'is-error');
  } finally {
    btn.disabled = false;
  }
}));
$('featured-remove').addEventListener('click', () => { post.featured = null; renderFeatured(); markDirty(); });
$('featured-file').addEventListener('change', e => { if (e.target.files[0]) setFeatured(e.target.files[0]); e.target.value = ''; });
['dragover', 'dragenter'].forEach(t => $('featured-drop').addEventListener(t, e => { e.preventDefault(); $('featured-drop').classList.add('is-drag'); }));
['dragleave', 'drop'].forEach(t => $('featured-drop').addEventListener(t, () => $('featured-drop').classList.remove('is-drag')));
$('featured-drop').addEventListener('drop', e => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) setFeatured(f); });

// ---------------------------------------------------------------------------
// Related posts, SEO checks, stats
// ---------------------------------------------------------------------------
function renderRelated() {
  const q = $('related-search').value.trim().toLowerCase();
  const chosen = new Set(post.related || []);
  const own = `/posts/${post.category}/${post.slug}/`;
  const items = siteIndex.filter(e => e.url !== own && (!q || e.title.toLowerCase().includes(q)))
    .sort((a, b) => (chosen.has(b.url) - chosen.has(a.url)) || (a.category === post.category ? -1 : 1));
  $('related-pick').innerHTML = items.slice(0, 40).map(e => `
    <li><label><input type="checkbox" value="${esc(e.url)}" ${chosen.has(e.url) ? 'checked' : ''}>
      <span>${esc(e.title)}<small>${esc(e.categoryLabel || e.category)}</small></span></label></li>`).join('');
}
$('related-search').addEventListener('input', renderRelated);
$('related-pick').addEventListener('change', e => {
  const set = new Set(post.related || []);
  if (e.target.checked) {
    if (set.size >= 3) { e.target.checked = false; toast('Pick at most 3 related tutorials.'); return; }
    set.add(e.target.value);
  } else set.delete(e.target.value);
  post.related = [...set];
  markDirty();
});

async function updateDerived() {
  if (!editorReady()) return { taken: false };
  const { blocks } = await editor.save();
  const title = $('f-title').value.trim();
  const desc = $('f-description').value.trim();
  const cat = $('f-category').value;
  const slug = slugify($('f-slug').value || title);
  $('slug-cat').textContent = cat;
  $('serp-cat').textContent = cat;
  $('serp-title').textContent = `${title || 'Post title'} - SQL Tips`;
  $('serp-desc').textContent = desc || 'Meta description';
  const dl = desc.length;
  $('desc-counter').textContent = `${dl} / 155`;
  $('desc-counter').className = `counter ${dl > 160 ? 'bad' : dl >= 110 ? 'ok' : ''}`;

  const words = wordCount(blocks);
  const h2 = blocks.filter(b => b.type === 'header' && Number(b.data.level) === 2).length;
  const imgs = blocks.filter(b => b.type === 'image');
  const noAlt = imgs.filter(b => !plainText(b.data.alt || b.data.caption || '')).length;
  const code = blocks.filter(b => b.type === 'sqlcode').length;
  const taken = siteIndex.some(e => e.url === `/posts/${cat}/${slug}/`) && post.status !== 'published';

  const checks = [
    [title.length >= 15 && title.length <= 65, `Title length ${title.length} (aim for 15–65)`],
    [dl >= 110 && dl <= 160, `Description length ${dl} (aim for 110–160)`],
    [!!post.featured, 'Feature photo added'],
    [!post.featured || !!$('f-featured-alt').value.trim(), 'Feature photo has alt text'],
    [noAlt === 0, noAlt ? `${noAlt} image(s) without a caption/description` : 'Every image has a caption'],
    [words >= 300, `${words} words (300+ recommended)`],
    [h2 >= 2, `${h2} section heading(s) (2+ recommended; 3+ adds a table of contents)`],
    [!!slug && !taken, taken ? 'This URL is already used by another article' : `URL: /posts/${cat}/${slug || '…'}/`],
  ];
  $('seo-checks').innerHTML = checks.map(([ok, text]) => `<li class="${ok ? 'ok' : 'warn'}">${esc(text)}</li>`).join('');
  $('stats').innerHTML = `
    <div><dt>Words</dt><dd>${words}</dd></div>
    <div><dt>Reading time</dt><dd>${readingMinutes(blocks)} min</dd></div>
    <div><dt>Sections</dt><dd>${h2}</dd></div>
    <div><dt>Code blocks</dt><dd>${code}</dd></div>
    <div><dt>Images</dt><dd>${imgs.length + (post.featured ? 1 : 0)}</dd></div>
    <div><dt>Tags</dt><dd>${(post.tags || []).length}</dd></div>`;
  return { taken };
}

// ---------------------------------------------------------------------------
// Preview / publish
// ---------------------------------------------------------------------------
let shellCache = null;
async function previewHtml() {
  await collect();
  if (!shellCache) shellCache = await (await fetch('/admin/lib/post-shell.tpl', { cache: 'no-store' })).text();
  const now = istIso(new Date());
  const p = { ...post, publishedAt: post.publishedAt || now, modifiedAt: now, title: post.title || 'Untitled post' };
  const index = siteIndex.filter(e => e.url !== `/posts/${p.category}/${p.slug}/`).concat([searchEntry(p)]);
  let html = renderPostPage(shellCache, p, pageContext(p, index));
  // no analytics or ads from previews
  html = html.replace(/<script[^>]*(googletagmanager|adsbygoogle|pagead2|gtag\()[\s\S]*?<\/script>/g, '')
    .replace(/<script>\s*window\.dataLayer[\s\S]*?<\/script>/g, '');
  return html;
}

$('btn-preview').addEventListener('click', async () => {
  $('preview-frame').srcdoc = await previewHtml();
  $('preview-dialog').showModal();
});
$('preview-close').addEventListener('click', () => $('preview-dialog').close());
document.querySelectorAll('.seg button').forEach(b => b.addEventListener('click', () => {
  document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('is-active', x === b));
  $('preview-frame').style.width = b.dataset.w + 'px';
}));

$('btn-save').addEventListener('click', () => save(true));

$('btn-publish').addEventListener('click', async () => {
  const msg = $('publish-msg');
  await save(false);
  const { taken } = await updateDerived();
  const problems = [];
  if (!post.title) problems.push('a title');
  if (!post.description) problems.push('a meta description');
  if (!post.featured) problems.push('a feature photo');
  if (!post.blocks.length) problems.push('some content');
  if (taken) problems.push('a URL that is not already used');
  // (feature photos without a JPEG copy get one from the publish function)
  if (problems.length) { msg.textContent = 'Add ' + problems.join(', ') + ' before publishing.'; return; }
  if (!auth.currentUser.emailVerified) { msg.textContent = 'Verify your email first (see the banner at the top).'; return; }
  const live = post.status === 'published';
  if (!confirm(live ? 'Update the live post on sqltips.in?' : `Publish "${post.title}" to sqltips.in now?`)) return;
  $('btn-publish').disabled = true;
  msg.textContent = 'Publishing… building the page and updating the site (this takes up to a minute).';
  try {
    const res = await publishFn({ id: post.id });
    post.status = 'published';
    post.dirty = false;
    post.publishedAtTs = new Date();
    // the publish function clears the schedule fields, so drop them here too
    delete post.scheduledFor; delete post.scheduleState; delete post.scheduleError;
    dirty = false;
    fillForm();
    msg.innerHTML = `Live: <a href="${esc(res.data.url)}" target="_blank" rel="noopener">${esc(res.data.url)}</a>`;
    toast(live ? 'Live post updated.' : 'Published!', 'is-ok');
    await loadSiteIndex();
  } catch (err) {
    msg.textContent = 'Publishing failed: ' + friendlyError(err);
  } finally {
    $('btn-publish').disabled = false;
  }
});

$('btn-unpublish').addEventListener('click', async () => {
  if (!confirm('Take this post off the live site? It stays here as a draft.')) return;
  $('publish-msg').textContent = 'Unpublishing…';
  try {
    await unpublishFn({ id: post.id });
    post.status = 'draft';
    fillForm();
    $('publish-msg').textContent = 'Removed from the live site. It is a draft again.';
    await loadSiteIndex();
  } catch (err) { $('publish-msg').textContent = 'Unpublish failed: ' + friendlyError(err); }
});

$('btn-delete').addEventListener('click', async () => {
  const target = post;
  if (saving) await saving;
  $('btn-delete').disabled = true;
  const wasDirty = dirty;
  try {
    const deleted = await deleteItems([{ id: target.id, title: target.title, live: target.status === 'published' }], note => {
      // no autosave from here on: it would write the post back
      post = null;
      dirty = false;
      $('publish-msg').textContent = note;
    });
    if (deleted && deleted.length) {
      await loadSiteIndex();
      location.hash = '#/';
      return;
    }
    if (!post) { post = target; dirty = wasDirty; }
    $('publish-msg').textContent = '';
  } finally {
    $('btn-delete').disabled = false;
  }
});

// ---------------------------------------------------------------------------
// LinkedIn kits: suggested post text, carousel PDF and first comment for every
// live article. Edits and "posted" dates are kept in Firestore (linkedin/{key}).
// ---------------------------------------------------------------------------
let liLibrary = null;        // /admin/linkedin/library.json: hand-written kits by URL
let liSaved = {};            // key -> { post, comment, postedAt }
let liLoadError = '';        // why the saved kits couldn't be read, if they couldn't
let liFilter = 'todo';
let kit = null;              // the kit on screen; null while one is loading
let kitReq = 0;              // increases with every openKit, so a slow one can't win
const pendingText = new Map(); // key -> { target, timer }: typed text not saved yet

const library = () => liLibrary || {};

async function loadLinkedInData() {
  const jobs = [];
  if (!liLibrary) {
    // left null on failure, so the next visit tries again
    jobs.push(fetch('/admin/linkedin/library.json', { cache: 'no-store' })
      .then(r => (r.ok ? r.json() : null)).then(j => { if (j && j.entries) liLibrary = j.entries; })
      .catch(() => {}));
  }
  jobs.push(getDocs(collection(db, 'linkedin'))
    .then(s => { liSaved = Object.fromEntries(s.docs.map(d => [d.id, d.data()])); liLoadError = ''; })
    .catch(err => { liLoadError = friendlyError(err); }));
  // always fresh: a post imported or published since the dashboard loaded
  // must be found here, with its writing-assistant kit
  jobs.push(getDocs(query(collection(db, 'posts'), orderBy('updatedAt', 'desc')))
    .then(takePosts)
    .catch(() => {}));
  await Promise.all(jobs);
}

// The slug can't change after publishing (the category can), so match on it
const adminPostFor = url => dashPosts.find(p => p.status === 'published' && p.slug && url === `/posts/${p.category}/${p.slug}/`)
  || dashPosts.find(p => p.status === 'published' && p.slug && url.endsWith(`/${p.slug}/`));

function kitSourceFor(entry) {
  const ap = adminPostFor(entry.url);
  if (ap && ap.linkedin) return { kit: normaliseKit(ap.linkedin), label: 'Written by the writing assistant for this article.' };
  if (library()[entry.url]) return { kit: normaliseKit(library()[entry.url]), label: 'Written for this article.' };
  return { kit: null, label: '' };
}

async function openLinkedIn() {
  flushKitText();
  try { await flushEditor(); } catch {}
  show('view-linkedin');
  $('li-summary').textContent = 'Loading…';
  await loadLinkedInData();
  renderLinkedIn();
}

document.querySelectorAll('[data-li-filter]').forEach(c => c.addEventListener('click', () => {
  document.querySelectorAll('[data-li-filter]').forEach(x => {
    x.classList.toggle('is-active', x === c);
    x.setAttribute('aria-pressed', String(x === c));
  });
  liFilter = c.dataset.liFilter;
  renderLinkedIn();
}));
$('li-search').addEventListener('input', () => renderLinkedIn());

$('li-list').addEventListener('click', e => {
  const share = e.target.closest('[data-share]');
  if (share) { shareNow(share.dataset.share); return; }
  const posted = e.target.closest('[data-posted]');
  if (posted) { markShared(posted.dataset.posted, posted); }
});

function renderLinkedIn() {
  const q = $('li-search').value.trim().toLowerCase();
  const rows = siteIndex.map(e => {
    const saved = liSaved[keyFor(e.url)] || {};
    return { e, saved, posted: tsToDate(saved.postedAt), ready: !!kitSourceFor(e).kit };
  });
  const done = rows.filter(r => r.posted).length;
  $('li-summary').textContent = liLoadError
    ? `Couldn't load what you've already shared (${liLoadError}). Posted dates are missing below.`
    : `${done} of ${rows.length} articles shared on LinkedIn`;
  const todo = rows.filter(r => !r.posted);
  const next = todo[0] && todo[0].e.url;
  let list = liFilter === 'todo' ? todo : liFilter === 'done' ? rows.filter(r => r.posted) : rows;
  if (liFilter !== 'todo') list = [...list].sort((a, b) => (b.posted || 0) - (a.posted || 0));
  list = list.filter(r => !q || r.e.title.toLowerCase().includes(q));
  $('li-list').innerHTML = list.length ? list.map(({ e, posted, ready }) => `
    <li class="post-item${e.url === next && liFilter === 'todo' ? ' is-next' : ''}">
      <a class="post-row" href="#/linkedin/${esc(keyFor(e.url))}">
        <span class="thumb">${e.img ? `<img src="${esc(e.img)}" alt="" loading="lazy">` : ''}</span>
        <span class="post-row-main">
          <span class="post-row-title">${esc(e.title)}</span>
          <span class="post-row-meta">${esc(e.categoryLabel || e.category || '')} · Published ${esc(e.date || '')}</span>
        </span>
        <span class="badge ${posted ? 'ok' : e.url === next ? '' : 'muted'}">${posted ? `Posted ${esc(fmtDate(posted))}` : e.url === next ? 'Up next' : ready ? 'Ready' : 'Auto draft'}</span>
      </a>
      <div class="post-row-actions">
        <button class="btn btn-small btn-li" type="button" data-share="${esc(e.url)}">
          <span class="li-mark" aria-hidden="true">in</span>Share now
        </button>
        ${posted ? '' : `<button class="btn btn-small" type="button" data-posted="${esc(e.url)}">✓ Mark posted</button>`}
      </div>
    </li>`).join('')
    : `<li class="empty">${liFilter === 'todo' ? 'Everything has been shared. Nice work.' : 'Nothing here yet.'}</li>`;
}

const KIT_CONTROLS = ['kit-post', 'kit-comment', 'kit-copy-post', 'kit-copy-comment', 'kit-posted', 'kit-reset'];
function setKitControls(enabled) {
  for (const id of KIT_CONTROLS) $(id).disabled = !enabled;
  document.querySelectorAll('[data-link-mode]').forEach(b => { b.disabled = !enabled; });
  $('kit-open').setAttribute('aria-disabled', String(!enabled));
}
function setPdfReady(ready) {
  $('kit-pdf').disabled = !ready;
  $('kit-share').disabled = !ready;
  $('kit-pdf').textContent = ready ? 'Download PDF' : 'Preparing PDF…';
}

async function openKit(key) {
  const req = ++kitReq;
  const current = () => req === kitReq && location.hash === `#/linkedin/${key}`;
  flushKitText();
  try { await flushEditor(); } catch {}
  show('view-kit');
  // nothing on screen may act on the previous article while this one loads
  kit = null;
  setKitControls(false);
  setPdfReady(false);
  $('kit-share').hidden = true;
  $('kit-title').textContent = 'Loading…';
  for (const id of ['kit-status', 'kit-source', 'kit-seemore', 'kit-count', 'kit-msg']) $(id).textContent = '';
  $('kit-post').value = '';
  $('kit-comment').value = '';
  $('kit-reset').hidden = true;
  $('kit-slides').innerHTML = '';

  await loadLinkedInData();
  if (!current()) return;
  const entry = siteIndex.find(e => keyFor(e.url) === key);
  if (!entry) { toast('That article is not on the live site.', 'is-error'); location.hash = '#/linkedin'; return; }

  let { kit: base, label } = kitSourceFor(entry);
  if (!base || !base.post || !base.slides.length) {
    let auto = null;
    try {
      const ap = adminPostFor(entry.url);
      auto = ap ? autoKitFromBlocks({ ...ap, blocks: readBlocks(ap) })
        : autoKitFromHtml(await (await fetch(entry.url, { cache: 'no-store' })).text(), entry);
    } catch { auto = { post: '', slides: [] }; }
    if (!current()) return;
    if (!base) label = 'Automatic draft from the article: read it and make it sound like you before posting.';
    base = { post: (base && base.post) || auto.post, slides: (base && base.slides.length ? base.slides : auto.slides) };
  }
  const saved = liSaved[key] = liSaved[key] || {};
  kit = { key, entry, base, saved, mode: saved.linkMode === 'comment' ? 'comment' : 'post' };
  const mine = kit;

  $('kit-title').textContent = entry.title;
  $('kit-source').textContent = label;
  $('kit-post').value = forMode(mine, typeof saved.post === 'string' ? saved.post : base.post);
  renderKitMode();
  $('kit-comment').value = typeof saved.comment === 'string' ? saved.comment : firstComment(entry.url);
  if (liLoadError) $('kit-msg').textContent = `Couldn't load your saved edits (${liLoadError}).`;
  setKitControls(true);
  renderKitText();
  renderKitStatus();

  const canvases = await renderSlides(base, entry);
  if (kit !== mine || !current()) return;
  mine.canvases = canvases;
  const strip = $('kit-slides');
  strip.innerHTML = '';
  canvases.forEach((c, i) => {
    c.setAttribute('role', 'img');
    c.setAttribute('aria-label', `Slide ${i + 1} of ${canvases.length}`);
    strip.append(c);
  });
  // built now, so "Share PDF" can call navigator.share straight from the tap
  // (Safari drops the tap's permission if the PDF is built after it)
  try { mine.pdfFile = await kitPdfFile(mine); } catch { mine.pdfFile = null; }
  if (kit !== mine) return;
  setPdfReady(!!mine.pdfFile);
  $('kit-share').hidden = !(mine.pdfFile && navigator.canShare && navigator.canShare({ files: [mine.pdfFile] }));
}

function renderKitText() {
  const text = $('kit-post').value;
  const n = text.length;
  $('kit-count').textContent = `${n.toLocaleString()} / ${POST_LIMIT.toLocaleString()}`;
  $('kit-count').className = `counter ${n > POST_LIMIT ? 'bad' : ''}`;
  // LinkedIn shows about 2–3 lines before "...see more"
  const lines = text.split('\n');
  let shown = '';
  for (const line of lines) {
    const next = shown ? shown + '\n' + line : line;
    if (next.length > SEE_MORE_AT || next.split('\n').length > 3) { if (!shown) shown = line.slice(0, SEE_MORE_AT); break; }
    shown = next;
  }
  $('kit-seemore').textContent = shown.trim();
  $('kit-reset').hidden = !kit || text === suggestedPost(kit);
  const traps = linkTraps(text, TLDS);
  $('kit-linkwarn').hidden = !traps.length;
  $('kit-linkwarn').textContent = traps.length
    ? `LinkedIn may turn ${traps.join(', ')} into ${traps.length > 1 ? 'links' : 'a link'} to another website. Use the full column name (product_id instead of p.id) or reword it.`
    : '';
}

// ---- where the article link goes: in the post (photo card) or in the first comment
const forMode = (k, text) => (k.mode === 'post' ? withLinkInPost(text, k.entry.url) : withLinkInComment(text));
const suggestedPost = k => forMode(k, k.base.post);

const MODE_TEXT = {
  post: {
    hint: "LinkedIn shows the article's feature photo as a big clickable card: the most direct way to bring readers to sqltips.in.",
    open: 'After pasting, wait a moment for the link card with the photo to appear, then post. On a phone this opens the LinkedIn app: tap <strong>Start a post</strong> and paste.',
    carousel: 'Not used with a link post: LinkedIn shows either the link card or a document, not both. Keep the carousel for a day you choose <strong>Carousel + link in comment</strong>.',
    comment: 'Not needed: the link is already in the post.',
  },
  comment: {
    hint: 'No link in the post, so LinkedIn usually shows it to more people. Add the carousel (step 2) and put the link in the first comment (step 3).',
    open: 'Download the PDF (step 2) first. Paste the text, choose <strong>Add a document</strong> and upload the PDF. On a phone this opens the LinkedIn app: tap <strong>Start a post</strong>.',
    carousel: 'In the LinkedIn post box choose <strong>Add a document</strong>, upload this PDF and give it a short title.',
    comment: 'Right after posting, add this as the first comment. The link is tagged so Google Analytics shows the visits that came from LinkedIn.',
  },
};

function renderKitMode() {
  const t = MODE_TEXT[kit.mode];
  document.querySelectorAll('[data-link-mode]').forEach(b => {
    const on = b.dataset.linkMode === kit.mode;
    b.classList.toggle('is-active', on);
    b.setAttribute('aria-pressed', String(on));
  });
  $('kit-mode-hint').textContent = t.hint;
  $('kit-open-hint').innerHTML = t.open;
  $('kit-carousel-note').innerHTML = t.carousel;
  $('kit-comment-note').textContent = t.comment;
  $('kit-comment-body').hidden = kit.mode === 'post';
  document.querySelector('.kit-carousel').classList.toggle('is-muted', kit.mode === 'post');
}

document.querySelectorAll('[data-link-mode]').forEach(b => b.addEventListener('click', () => {
  if (!kit || kit.mode === b.dataset.linkMode) return;
  const target = kit;
  cancelKitText(target.key);
  target.mode = b.dataset.linkMode;
  $('kit-post').value = forMode(target, $('kit-post').value);
  renderKitMode();
  renderKitText();
  const change = textChange(target, $('kit-post').value, $('kit-comment').value);
  saveKit({ ...change.fields, linkMode: target.mode }, { ...change.local, linkMode: target.mode }, target);
}));

function renderKitStatus() {
  const posted = tsToDate(kit.saved.postedAt);
  $('kit-status').textContent = posted ? `Posted on LinkedIn ${fmtDate(posted)}` : 'Not posted yet';
  $('kit-posted').textContent = posted ? 'Mark as not posted' : 'Mark as posted';
  $('kit-posted').className = posted ? 'btn' : 'btn btn-primary';
}

// fields: what Firestore gets; local: the same change for the in-memory copy
// (undefined removes a key)
async function saveKit(fields, local, target) {
  if (!target) return false;
  try {
    await setDoc(doc(db, 'linkedin', target.key), { url: target.entry.url, ...fields, updatedAt: serverTimestamp() }, { merge: true });
    for (const [k, v] of Object.entries(local)) {
      if (v === undefined) delete target.saved[k]; else target.saved[k] = v;
    }
    liSaved[target.key] = target.saved;
    if (kit === target) $('kit-msg').textContent = '';
    return true;
  } catch (err) {
    if (kit === target) $('kit-msg').textContent = `Couldn't save: ${friendlyError(err)}`;
    else toast(`Couldn't save your LinkedIn edit: ${friendlyError(err)}`, 'is-error');
    return false;
  }
}

// Text that matches the suggestion is stored as "no edit", so later
// improvements to the suggested text still show up
function textChange(target, post, comment) {
  const fields = {}, local = {};
  const add = (k, value, suggested) => {
    if (value === suggested) { fields[k] = deleteField(); local[k] = undefined; }
    else { fields[k] = value; local[k] = value; }
  };
  add('post', post, suggestedPost(target));
  add('comment', comment, firstComment(target.entry.url));
  return { fields, local };
}

// One timer per article: typing in a second kit never cancels the first
// kit's save, and leaving the page saves straight away
function queueKitText() {
  if (!kit) return;
  const target = kit;
  const change = textChange(target, $('kit-post').value, $('kit-comment').value);
  const p = pendingText.get(target.key);
  if (p) clearTimeout(p.timer);
  pendingText.set(target.key, { target, change, timer: setTimeout(() => flushKitText(target.key), 1200) });
}
function flushKitText(onlyKey) {
  for (const [key, p] of [...pendingText]) {
    if (onlyKey && key !== onlyKey) continue;
    clearTimeout(p.timer);
    pendingText.delete(key);
    saveKit(p.change.fields, p.change.local, p.target);
  }
}
function cancelKitText(key) {
  const p = pendingText.get(key);
  if (p) { clearTimeout(p.timer); pendingText.delete(key); }
}
window.addEventListener('pagehide', () => flushKitText());
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushKitText(); });

$('kit-post').addEventListener('input', () => { renderKitText(); queueKitText(); });
$('kit-comment').addEventListener('input', queueKitText);
$('kit-reset').addEventListener('click', () => {
  if (!kit) return;
  cancelKitText(kit.key);
  $('kit-post').value = suggestedPost(kit);
  renderKitText();
  const change = textChange(kit, suggestedPost(kit), $('kit-comment').value);
  saveKit(change.fields, change.local, kit);
});

// Puts a post on the clipboard as HTML (one paragraph per line, so LinkedIn's
// editor keeps the blank lines) plus plain text for everything else. Must be
// called straight from the tap, before any await (Safari's rule).
function writePostClipboard(text) {
  if (navigator.clipboard && window.ClipboardItem && navigator.clipboard.write) {
    try {
      return navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob([text], { type: 'text/plain' }),
        'text/html': new Blob([postHtml(text)], { type: 'text/html' }),
      })]).catch(() => navigator.clipboard.writeText(text));
    } catch {}
  }
  return navigator.clipboard.writeText(text);
}

// Clipboard API first; the fallback reports failure instead of pretending,
// and leaves the text selected so it can be copied by hand
async function copyText(text, what, field, rich = false) {
  let copied = false;
  try { await (rich ? writePostClipboard(text) : navigator.clipboard.writeText(text)); copied = true; } catch {}
  if (!copied) {
    const t = document.createElement('textarea');
    t.value = text;
    t.setAttribute('readonly', '');
    t.style.cssText = 'position:fixed;top:0;left:0;opacity:0;font-size:16px';
    document.body.append(t);
    t.focus(); t.select(); t.setSelectionRange(0, text.length);
    try { copied = document.execCommand('copy'); } catch {}
    t.remove();
  }
  if (copied) { toast(`${what} copied.`, 'is-ok'); return; }
  field.focus(); field.select();
  toast("Couldn't copy automatically. The text is selected: use Copy from your phone's menu.", 'is-error');
}
$('kit-copy-post').addEventListener('click', () => kit && copyText($('kit-post').value, 'Post text', $('kit-post'), true));
$('kit-copy-comment').addEventListener('click', () => kit && copyText($('kit-comment').value, 'Comment', $('kit-comment')));
// "Copy & open LinkedIn": copy in the same tap, then let the link open
$('kit-open').addEventListener('click', e => {
  if (!kit) { e.preventDefault(); return; }
  try {
    writePostClipboard($('kit-post').value).then(() => toast('Post text copied. Paste it into a new LinkedIn post.', 'is-ok'), () => {});
  } catch {}
});

async function kitPdfFile(target) {
  const blob = await slidesPdf(target.canvases, target.entry.title);
  const name = `${target.entry.url.split('/').filter(Boolean).pop() || 'sqltips'}-carousel.pdf`;
  return new File([blob], name, { type: 'application/pdf' });
}
$('kit-pdf').addEventListener('click', () => {
  if (!kit || !kit.pdfFile) { toast('The PDF is still being prepared.'); return; }
  const a = document.createElement('a');
  a.href = URL.createObjectURL(kit.pdfFile);
  a.download = kit.pdfFile.name;
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 30000);
});
$('kit-share').addEventListener('click', () => {
  if (!kit || !kit.pdfFile) { toast('The PDF is still being prepared.'); return; }
  navigator.share({ files: [kit.pdfFile], title: kit.entry.title })
    .catch(err => { if (err && err.name !== 'AbortError') toast("Sharing didn't work here. Use Download PDF instead.", 'is-error'); });
});

// Updates the screen at once and saves in the background (Firestore queues
// the write while offline); only a refused write puts the old state back
$('kit-posted').addEventListener('click', () => {
  if (!kit) return;
  const target = kit;
  const before = target.saved.postedAt;
  const posted = !!before;
  if (posted) delete target.saved.postedAt; else target.saved.postedAt = new Date();
  renderKitStatus();
  toast(posted ? 'Moved back to "Not posted".' : 'Marked as posted.', 'is-ok');
  saveKit({ postedAt: posted ? deleteField() : serverTimestamp() }, {}, target).then(saved => {
    if (saved) return;
    if (before) target.saved.postedAt = before; else delete target.saved.postedAt;
    if (kit === target) renderKitStatus();
  });
});

// Ctrl/Cmd+S saves
window.addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 's' && !$('view-editor').hidden) { e.preventDefault(); save(true); }
});
