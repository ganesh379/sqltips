// SQL Tips admin — publish / unpublish posts to the live site.
//
// adminPublish({ id })    renders posts/{id} with the shared renderer and
//                          updates the post page, category/author/home
//                          listings, sidebars, sitemap and search index
// adminUnpublish({ id })   removes it again
// adminPublishMany({ ids }) / adminUnpublishMany({ ids })
//                          the same for several posts, in ONE Hosting release
// adminDeleteMany({ ids, urls })
//                          deletes posts for good: anything live comes off the
//                          site first. urls are older articles that were never
//                          written in the admin
// publishScheduled         every 5 minutes: puts posts whose scheduled time
//                          has arrived on the site by themselves
//
// Live: changed files are deployed through the Firebase Hosting API.
// Emulator: files are written straight into the site folder.
import { onCall, onRequest, HttpsError } from 'firebase-functions/v2/https';
import { onSchedule } from 'firebase-functions/v2/scheduler';
import { defineString } from 'firebase-functions/params';
import { GoogleAuth } from 'google-auth-library';
import { setGlobalOptions, logger } from 'firebase-functions/v2';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore, Timestamp, FieldValue } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import sharp from 'sharp';
import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { applyPublish, applyUnpublish, applyRemoveArticle, refreshShared, ARTICLE_URL, REGISTRY } from './lib/site-update.mjs';
import { CATEGORIES, istIso, slugify } from './lib/render.mjs';
import { liveIO, localIO } from './io.js';
import { deploy } from './hosting.js';

// Keep in sync with admin/config.js, firestore.rules and storage.rules
const ADMIN_EMAILS = ['ganeshpudi12@gmail.com'];
const SITE_ID = 'sqltips-a8307';
const EMULATOR = process.env.FUNCTIONS_EMULATOR === 'true';
const HERE = dirname(fileURLToPath(import.meta.url));

// One publish at a time: the site files are read, edited and released as a
// whole, so concurrent publishes must not interleave.
setGlobalOptions({ region: 'us-central1', maxInstances: 1, concurrency: 1, memory: '512MiB', timeoutSeconds: 300 });

initializeApp();
const db = getFirestore();
const shell = () => readFileSync(join(HERE, 'lib', 'post-shell.tpl'), 'utf8');

function requireAdmin(request) {
  const t = request.auth && request.auth.token;
  if (!t) throw new HttpsError('unauthenticated', 'Sign in first.');
  if (!ADMIN_EMAILS.includes(String(t.email || '').toLowerCase())) throw new HttpsError('permission-denied', 'Not an admin account.');
  if (!t.email_verified && !EMULATOR) throw new HttpsError('permission-denied', 'Verify your email address before publishing.');
}

const IMAGE_URL = /^(https:\/\/firebasestorage\.googleapis\.com\/v0\/b\/[\w.-]+\/o\/[^"'<>\s]+|\/wp-content\/uploads\/[^"'<>\s]+|http:\/\/127\.0\.0\.1:9199\/v0\/b\/[\w.-]+\/o\/[^"'<>\s]+)$/;

// Editor content is stored as a JSON string (Firestore can't hold the
// arrays-inside-arrays a table produces); older drafts used a plain array.
function readBlocks(doc) {
  if (typeof doc.blocksJson === 'string') {
    try { return JSON.parse(doc.blocksJson); } catch { return []; }
  }
  return Array.isArray(doc.blocks) ? doc.blocks : [];
}

function validate(doc) {
  const errors = [];
  if (!doc.title || doc.title.length < 5) errors.push('a title');
  if (!CATEGORIES[doc.category]) errors.push('a category');
  if (!doc.slug || slugify(doc.slug) !== doc.slug) errors.push('a valid URL slug');
  if (!doc.description) errors.push('a meta description');
  if (!doc.featured || !IMAGE_URL.test(doc.featured.url || '')) errors.push('a feature photo');
  if (!Array.isArray(doc.blocks) || !doc.blocks.length) errors.push('some content');
  if (errors.length) throw new HttpsError('failed-precondition', 'The post needs ' + errors.join(', ') + '.');
}

// Link previews need a JPEG (LinkedIn often shows no photo for WebP). The
// admin uploads one with each new feature photo; for photos uploaded before
// that, make it here from the WebP in Cloud Storage. Never blocks publishing:
// on any problem the WebP itself is used.
async function ensureSocialImage(featured) {
  if (featured.ogUrl || !/\.webp(\?|$)/i.test(featured.url || '')) return featured.ogUrl || null;
  const m = String(featured.url).match(/^(.*\/v0\/b\/([\w.-]+)\/o\/)([^?]+)/);
  if (!m) return featured.url;
  const [, base, bucketName, encodedPath] = m;
  try {
    const path = decodeURIComponent(encodedPath);
    if (!path.startsWith('uploads/')) return featured.url;
    const bucket = getStorage().bucket(bucketName);
    const [webp] = await bucket.file(path).download();
    const jpeg = await sharp(webp).flatten({ background: '#ffffff' }).jpeg({ quality: 86, mozjpeg: true }).toBuffer();
    const ogPath = path.replace(/\.webp$/i, '') + '-og.jpg';
    await bucket.file(ogPath).save(jpeg, {
      contentType: 'image/jpeg',
      metadata: { cacheControl: 'public, max-age=31536000, immutable' },
    });
    return `${base}${encodeURIComponent(ogPath)}?alt=media`;
  } catch (err) {
    logger.warn('could not make a JPEG copy of the feature photo', { url: featured.url, error: String(err) });
    return featured.url;
  }
}

function siteIO() {
  return EMULATOR ? localIO(process.env.SITE_ROOT || resolve(HERE, '..')) : liveIO(SITE_ID);
}

async function commit(io, message) {
  if (EMULATOR) return { files: io.changes.size };
  const result = await deploy(SITE_ID, io.changes, message);
  logger.info('released', { message, ...result, changed: io.changes.size });
  return result;
}

// ---------------------------------------------------------------------------
// Publishing
//
// One Hosting release can carry any number of posts: the IO layer collects
// every file change in a Map and deploy() releases them together. So
// publishing ten posts is one release, not ten, and the site is never left
// half-updated between them.
// ---------------------------------------------------------------------------
const POST_ID = /^[\w-]{6,40}$/;
const MAX_BATCH = 25;               // one release; the bulk functions have 540s

// Stages one post into `io` and returns what to write to Firestore once the
// release has succeeded. Throws HttpsError when the post is not ready.
async function stagePublish(ref, doc, io, lists = true) {
  doc.blocks = readBlocks(doc);
  validate(doc);

  const now = istIso(new Date());
  const firstPublish = doc.status !== 'published' || !doc.publishedAt;
  if (!IMAGE_URL.test(doc.featured.ogUrl || '')) {
    const ogUrl = await ensureSocialImage({ ...doc.featured, ogUrl: null });
    if (ogUrl && ogUrl !== doc.featured.url) await ref.update({ 'featured.ogUrl': ogUrl });
    doc.featured = { ...doc.featured, ogUrl };
  }
  const post = {
    slug: doc.slug,
    title: doc.title.trim(),
    category: doc.category,
    tags: (doc.tags || []).slice(0, 8),
    description: doc.description.trim(),
    // the JPEG copy for link previews is only kept if it is one of our images
    featured: { ...doc.featured, ogUrl: IMAGE_URL.test(doc.featured.ogUrl || '') ? doc.featured.ogUrl : null },
    blocks: doc.blocks,
    related: (doc.related || []).slice(0, 3),
    publishedAt: firstPublish ? now : doc.publishedAt,
    modifiedAt: now,
  };

  // The URL must not belong to another article. Reading through `io` means a
  // post staged earlier in this same batch is taken into account.
  const index = JSON.parse((await io.read('/search-index.json')) || '[]');
  const url = `/posts/${post.category}/${post.slug}/`;
  const ownUrl = doc.publishedSlug ? `/posts/${doc.publishedCategory}/${doc.publishedSlug}/` : null;
  if (index.some(e => e.url === url) && url !== ownUrl) {
    throw new HttpsError('already-exists', `${url} is already used by another article. Change the URL slug.`);
  }
  if (doc.publishedSlug && doc.publishedSlug !== post.slug) await applyUnpublish(io, doc.publishedSlug, { lists });

  const { url: live } = await applyPublish(io, post, { shell: shell(), lists });
  return {
    url: live, firstPublish, title: post.title,
    patch: {
      status: 'published', dirty: false,
      publishedAt: post.publishedAt, modifiedAt: post.modifiedAt,
      publishedAtTs: firstPublish ? Timestamp.now() : (doc.publishedAtTs || Timestamp.now()),
      publishedSlug: post.slug, publishedCategory: post.category,
      // it is live now, so it is no longer waiting for its scheduled time
      scheduledFor: FieldValue.delete(),
      scheduleState: FieldValue.delete(),
      scheduleError: FieldValue.delete(),
      scheduleFailedAt: FieldValue.delete(),
    },
  };
}

// Publishes every id in one release. With strict, the first problem is thrown
// (used by adminPublish, which is about a single post the admin is watching);
// otherwise every post is attempted and the problems are reported per id.
async function publishIds(ids, { strict = false } = {}) {
  const io = siteIO();
  const staged = [];
  const lists = ids.length === 1;    // several posts: rebuild the shared pages once, at the end
  const failed = [];
  for (const id of ids) {
    const ref = db.collection('posts').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      if (strict) throw new HttpsError('not-found', 'Post not found.');
      failed.push({ id, title: '', error: 'Post not found.' });
      continue;
    }
    try {
      staged.push({ ref, ...(await stagePublish(ref, snap.data(), io, lists)) });
    } catch (err) {
      if (strict) throw err;
      failed.push({ id, title: snap.data().title || '', error: err.message || String(err) });
    }
  }
  if (!staged.length) return { published: [], failed };
  if (!lists) await refreshShared(io);

  const titles = staged.map(s => s.title);
  await commit(io, staged.length === 1
    ? `${staged[0].firstPublish ? 'Publish' : 'Update'}: ${titles[0]}`
    : `Publish ${staged.length} posts: ${titles.join('; ').slice(0, 300)}`);

  const published = [];
  for (const s of staged) {
    await s.ref.set(s.patch, { merge: true });
    published.push({ id: s.ref.id, title: s.title, url: s.url, firstPublish: s.firstPublish });
  }
  return { published, failed };
}

// Takes every id off the live site in one release.
async function unpublishIds(ids, { strict = false } = {}) {
  const io = siteIO();
  const done = [];
  const gone = [];
  const failed = [];
  for (const id of ids) {
    const ref = db.collection('posts').doc(id);
    const snap = await ref.get();
    if (!snap.exists) {
      if (strict) throw new HttpsError('not-found', 'Post not found.');
      failed.push({ id, title: '', error: 'Post not found.' });
      continue;
    }
    const doc = snap.data();
    if (doc.status !== 'published' || !doc.publishedSlug) {
      if (strict) throw new HttpsError('failed-precondition', 'This post is not published.');
      failed.push({ id, title: doc.title || '', error: 'Not published.' });
      continue;
    }
    const { url } = await applyUnpublish(io, doc.publishedSlug, { lists: false, category: doc.publishedCategory });
    if (url) gone.push(url);
    done.push({ ref, id, title: doc.title || doc.publishedSlug });
  }
  if (!done.length) return { unpublished: [], failed };
  await refreshShared(io, { gone });

  const titles = done.map(d => d.title);
  await commit(io, done.length === 1
    ? `Unpublish: ${titles[0]}`
    : `Unpublish ${done.length} posts: ${titles.join('; ').slice(0, 300)}`);
  for (const d of done) {
    await d.ref.set({ status: 'draft', dirty: false, publishedSlug: null, publishedCategory: null }, { merge: true });
  }
  return { unpublished: done.map(d => ({ id: d.id, title: d.title })), failed };
}

// Deletes posts for good, live ones included, in one release. The stored text
// goes last, so a release that fails leaves everything as it was.
async function deletePosts(ids, urls) {
  const io = siteIO();
  const gone = [], done = [], failed = [];
  for (const id of ids) {
    const ref = db.collection('posts').doc(id);
    const snap = await ref.get();
    if (!snap.exists) { done.push({ id, title: '' }); continue; }      // already deleted
    const doc = snap.data();
    if (doc.publishedSlug) {
      const { url } = await applyUnpublish(io, doc.publishedSlug, { lists: false, category: doc.publishedCategory });
      if (url) gone.push(url);
    }
    done.push({ ref, id, title: doc.title || 'Untitled draft', from: doc.importedFrom || '' });
  }
  if (urls.length) {
    const registry = JSON.parse((await io.read(REGISTRY)) || '[]');
    for (const url of urls) {
      if (registry.some(p => `/posts/${p.category}/${p.slug}/` === url)) {
        failed.push({ url, title: url, error: 'This one was written in the admin. Delete it from its own row.' });
      } else if (!(await io.read(`${url}index.html`))) {
        failed.push({ url, title: url, error: 'It is not on the site any more.' });
      } else {
        await applyRemoveArticle(io, url, { lists: false });
        gone.push(url);
        done.push({ url, title: url });
      }
    }
  }
  if (gone.length) {
    await refreshShared(io, { gone });
    await commit(io, `Delete ${gone.length} post${gone.length === 1 ? '' : 's'}: ${done.map(d => d.title).join('; ').slice(0, 300)}`);
  }
  for (const d of done) {
    if (!d.ref) continue;
    // one that came from the writing assistant leaves a note, or the admin
    // would offer the same draft for review again
    if (d.from) await d.ref.set({ status: 'dismissed', importedFrom: d.from, title: d.title, updatedAt: Timestamp.now() });
    else await d.ref.delete();
  }
  return { deleted: done.map(({ id, url, title }) => ({ id, url, title })), failed };
}

// Checks and de-duplicates the ids a caller sent
function readIds(request) {
  const raw = (request.data && request.data.ids) || [];
  if (!Array.isArray(raw) || !raw.length) throw new HttpsError('invalid-argument', 'No posts were given.');
  const ids = [...new Set(raw.map(String))];
  if (ids.length > MAX_BATCH) throw new HttpsError('invalid-argument', `Up to ${MAX_BATCH} posts at a time.`);
  for (const id of ids) if (!POST_ID.test(id)) throw new HttpsError('invalid-argument', 'One of the post ids is not valid.');
  return ids;
}

export const adminPublish = onCall(async request => {
  requireAdmin(request);
  const id = String((request.data && request.data.id) || '');
  if (!POST_ID.test(id)) throw new HttpsError('invalid-argument', 'Missing post id.');
  const { published } = await publishIds([id], { strict: true });
  return { url: published[0].url, absoluteUrl: `https://sqltips.in${published[0].url}` };
});

export const adminUnpublish = onCall(async request => {
  requireAdmin(request);
  const id = String((request.data && request.data.id) || '');
  if (!POST_ID.test(id)) throw new HttpsError('invalid-argument', 'Missing post id.');
  await unpublishIds([id], { strict: true });
  return { ok: true };
});

// Bulk: publish or update several posts in one release. Posts that are not
// ready are reported back by id instead of stopping the others.
const LONG = { timeoutSeconds: 540 };
export const adminPublishMany = onCall(LONG, async request => {
  requireAdmin(request);
  return publishIds(readIds(request));
});

export const adminUnpublishMany = onCall(LONG, async request => {
  requireAdmin(request);
  return unpublishIds(readIds(request));
});

export const adminDeleteMany = onCall(LONG, async request => {
  requireAdmin(request);
  const data = request.data || {};
  const urls = [...new Set((Array.isArray(data.urls) ? data.urls : []).map(String))];
  const ids = Array.isArray(data.ids) && data.ids.length ? readIds(request) : [];
  if (!ids.length && !urls.length) throw new HttpsError('invalid-argument', 'No posts were given.');
  if (ids.length + urls.length > MAX_BATCH) throw new HttpsError('invalid-argument', `Up to ${MAX_BATCH} posts at a time.`);
  for (const url of urls) if (!ARTICLE_URL.test(url)) throw new HttpsError('invalid-argument', 'One of the article addresses is not valid.');
  return deletePosts(ids, urls);
});

// ---------------------------------------------------------------------------
// Scheduled publishing
//
// A post with scheduledFor in the future and scheduleState 'pending' goes live
// by itself. This runs every five minutes, so a post appears within five
// minutes of its time. Only one query field is used (scheduledFor), so no
// composite index is needed; the state is checked here.
//
// Both outcomes clear scheduledFor, so the queue always empties and a post can
// never be attempted twice: a failure is recorded on the post as
// scheduleState 'failed' with the reason, and shown in the admin.
// ---------------------------------------------------------------------------
export const publishScheduled = onSchedule({
  schedule: 'every 5 minutes',
  timeZone: 'Asia/Kolkata',
  timeoutSeconds: 540,
  retryCount: 0,                     // a failure is recorded on the post, not retried blindly
}, async () => {
  const snap = await db.collection('posts')
    .where('scheduledFor', '<=', Timestamp.now())
    .orderBy('scheduledFor')
    .limit(MAX_BATCH)
    .get();
  const due = snap.docs.filter(d => d.data().scheduleState === 'pending');
  if (!due.length) return;

  const ids = due.map(d => d.id);
  logger.info('scheduled publish: due now', { ids });
  const { published, failed } = await publishIds(ids);
  for (const f of failed) {
    logger.error('scheduled publish failed', f);
    await db.collection('posts').doc(f.id).set({
      scheduleState: 'failed',
      scheduleError: String(f.error).slice(0, 300),
      scheduleFailedAt: Timestamp.now(),
      scheduledFor: FieldValue.delete(),       // out of the queue; the admin decides what next
    }, { merge: true });
  }
  logger.info('scheduled publish: done', { published: published.length, failed: failed.length });
});

// ---------------------------------------------------------------------------
// Reader counts from Google Analytics (GA4 Data API). The property id is set
// in functions/.env (GA_PROPERTY_ID); the function's service account must be
// a Viewer on that property, and the Google Analytics Data API enabled.
// ---------------------------------------------------------------------------
const GA_PROPERTY_ID = defineString('GA_PROPERTY_ID', { default: '' });
const gaAuth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/analytics.readonly'] });
const GA_START = '2015-08-14';                 // earliest date GA4 accepts
const STATS_TTL = 6 * 60 * 60 * 1000;          // Google Analytics is asked at most every 6 hours

async function gaReport(body) {
  const id = GA_PROPERTY_ID.value();
  if (!/^\d+$/.test(id)) throw new Error('GA_PROPERTY_ID is not set');
  const client = await gaAuth.getClient();
  const res = await client.request({
    url: `https://analyticsdata.googleapis.com/v1beta/properties/${id}:runReport`, method: 'POST', data: body,
  });
  return res.data;
}

const metric = (row, i) => Number((row && row.metricValues && row.metricValues[i] && row.metricValues[i].value) || 0);

let statsMemo = null;                            // { readers, at } kept between requests

// Public: { readers } for the site footer. Served through the /api/stats
// rewrite, so Firebase Hosting's CDN caches it; query strings are ignored and
// Google Analytics is only asked when the saved number is over 6 hours old.
export const siteStats = onRequest({ invoker: 'public', maxInstances: 2, concurrency: 40, memory: '256MiB', timeoutSeconds: 30 }, async (req, res) => {
  if (req.method !== 'GET') { res.status(405).set('Allow', 'GET').end(); return; }
  try {
    const now = Date.now();
    if (!statsMemo || now - statsMemo.at > STATS_TTL) {
      const saved = (await db.doc('stats/site').get()).data();
      if (saved && now - saved.at.toMillis() < STATS_TTL) {
        statsMemo = { readers: saved.readers, at: saved.at.toMillis() };
      } else {
        try {
          const r = await gaReport({ dateRanges: [{ startDate: GA_START, endDate: 'today' }], metrics: [{ name: 'totalUsers' }] });
          const readers = metric((r.rows || [])[0], 0);
          await db.doc('stats/site').set({ readers, at: Timestamp.now() });
          statsMemo = { readers, at: now };
        } catch (err) {
          logger.warn('siteStats: Google Analytics request failed', { error: String(err && err.message || err) });
          if (!saved) throw err;
          // keep showing the last good number; try Google Analytics again in an hour
          statsMemo = { readers: saved.readers, at: now - STATS_TTL + 60 * 60 * 1000 };
        }
      }
    }
    res.set('Cache-Control', 'public, max-age=1800, s-maxage=21600');
    res.json({ readers: statsMemo.readers, updated: new Date(statsMemo.at).toISOString() });
  } catch (err) {
    res.set('Cache-Control', 'public, max-age=300, s-maxage=600');
    res.status(503).json({ readers: null });
  }
});

async function serviceAccountEmail() {
  try {
    const r = await fetch('http://metadata.google.internal/computeMetadata/v1/instance/service-accounts/default/email',
      { headers: { 'Metadata-Flavor': 'Google' }, signal: AbortSignal.timeout(1500) });
    return r.ok ? (await r.text()).trim() : null;
  } catch { return null; }
}

// Admin only: readers today / 7 days / 30 days / all time, and top articles
export const adminStats = onCall({ memory: '256MiB', timeoutSeconds: 60 }, async request => {
  requireAdmin(request);
  const serviceAccount = await serviceAccountEmail();
  if (!/^\d+$/.test(GA_PROPERTY_ID.value())) return { configured: false, serviceAccount };
  try {
    const [totals, pages] = await Promise.all([
      gaReport({
        dateRanges: [
          { startDate: GA_START, endDate: 'today', name: 'all' },
          { startDate: '29daysAgo', endDate: 'today', name: 'month' },
          { startDate: '6daysAgo', endDate: 'today', name: 'week' },
          { startDate: 'today', endDate: 'today', name: 'today' },
        ],
        metrics: [{ name: 'totalUsers' }, { name: 'screenPageViews' }],
      }),
      gaReport({
        dateRanges: [{ startDate: '29daysAgo', endDate: 'today' }],
        dimensions: [{ name: 'pagePath' }],
        metrics: [{ name: 'screenPageViews' }, { name: 'totalUsers' }],
        dimensionFilter: { filter: { fieldName: 'pagePath', stringFilter: { matchType: 'BEGINS_WITH', value: '/posts/' } } },
        orderBys: [{ metric: { metricName: 'screenPageViews' }, desc: true }],
        limit: 20,
      }),
    ]);
    const ranges = {};
    for (const row of totals.rows || []) {
      const name = row.dimensionValues && row.dimensionValues[0] && row.dimensionValues[0].value;
      if (name) ranges[name] = { users: metric(row, 0), views: metric(row, 1) };
    }
    const top = (pages.rows || []).map(row => ({ path: row.dimensionValues[0].value, views: metric(row, 0), users: metric(row, 1) }));
    return { configured: true, serviceAccount, ranges, top };
  } catch (err) {
    const message = String((err && err.response && err.response.data && err.response.data.error && err.response.data.error.message) || (err && err.message) || err);
    return { configured: true, serviceAccount, error: message.slice(0, 400) };
  }
});
