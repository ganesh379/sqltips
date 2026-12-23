// Drafts written by the scheduled writing assistant: list them from the
// drafts branch on GitHub, validate them, and draw a branded feature image.
import { DRAFTS } from './config.js';
import { CATEGORIES, CODE_LANGUAGES, CALLOUTS, slugify } from './lib/render.mjs';
import { normaliseKit } from './linkedin.js';
import { makeCover } from './cover.js';

const API = `https://api.github.com/repos/${DRAFTS.repo}/contents/${DRAFTS.dir}?ref=${encodeURIComponent(DRAFTS.branch)}`;

// [{ path, title, category, description, generatedAt, data }]
export async function listAssistantDrafts() {
  const res = await fetch(API, { headers: { Accept: 'application/vnd.github+json' }, cache: 'no-store' });
  if (res.status === 404) return [];                       // branch or folder not created yet
  if (!res.ok) throw new Error(`GitHub returned ${res.status} while listing drafts`);
  const files = (await res.json()).filter(f => f.type === 'file' && /\.json$/.test(f.name));
  const drafts = await Promise.all(files.map(async f => {
    try {
      const raw = await (await fetch(f.download_url, { cache: 'no-store' })).json();
      const data = validateDraft(raw);
      return { path: f.path, sha: f.sha, title: data.title, category: data.category, description: data.description, generatedAt: data.generatedAt, data };
    } catch (e) {
      return { path: f.path, error: e.message };
    }
  }));
  return drafts.sort((a, b) => String(b.generatedAt || '').localeCompare(String(a.generatedAt || '')));
}

const BLOCK_RULES = {
  paragraph: d => typeof d.text === 'string',
  header: d => typeof d.text === 'string' && [2, 3, 4].includes(Number(d.level)),
  list: d => ['ordered', 'unordered', 'checklist'].includes(d.style) && Array.isArray(d.items),
  sqlcode: d => typeof d.code === 'string' && !!CODE_LANGUAGES[d.language],
  table: d => Array.isArray(d.content) && d.content.every(r => Array.isArray(r) && r.every(c => typeof c === 'string')),
  callout: d => !!CALLOUTS[d.type] && typeof d.text === 'string',
  quote: d => typeof d.text === 'string',
  delimiter: () => true,
};

// Throws with a readable message when a draft doesn't match the format the
// writing assistant is asked to produce (see _tools/writer/WRITER_PROMPT.md).
export function validateDraft(raw) {
  if (!raw || typeof raw !== 'object') throw new Error('not a JSON object');
  const need = k => { if (!raw[k] || typeof raw[k] !== 'string') throw new Error(`missing "${k}"`); return raw[k].trim(); };
  const title = need('title');
  const description = need('description');
  const category = need('category');
  if (!CATEGORIES[category]) throw new Error(`unknown category "${category}"`);
  if (!Array.isArray(raw.blocks) || raw.blocks.length < 5) throw new Error('too few content blocks');
  const blocks = raw.blocks.map((b, i) => {
    const rule = b && BLOCK_RULES[b.type];
    if (!rule) throw new Error(`block ${i + 1}: unsupported type "${b && b.type}"`);
    const data = b.data || {};
    if (!rule(data)) throw new Error(`block ${i + 1} (${b.type}): unexpected data`);
    if (b.type === 'list') data.items = normaliseListItems(data.items);
    return { type: b.type, data };
  });
  return {
    title,
    slug: slugify(raw.slug || title),
    category,
    description,
    tags: (Array.isArray(raw.tags) ? raw.tags : []).map(t => String(t).toLowerCase().trim()).filter(Boolean).slice(0, 8),
    blocks,
    related: (Array.isArray(raw.related) ? raw.related : []).filter(u => /^\/posts\/[a-z-]+\/[a-z0-9-]+\/$/.test(u)).slice(0, 3),
    focusKeyword: raw.focusKeyword || '',
    sources: Array.isArray(raw.sources) ? raw.sources.slice(0, 12) : [],
    generatedAt: raw.generatedAt || '',
    linkedin: normaliseKit(raw.linkedin),   // optional LinkedIn post + carousel slides
  };
}

// Accepts plain strings or {content, items} objects (Editor.js list v2)
function normaliseListItems(items) {
  return (items || []).map(it => typeof it === 'string'
    ? { content: it, meta: {}, items: [] }
    : { content: String(it.content || it.text || ''), meta: it.meta || {}, items: normaliseListItems(it.items) });
}

// ---------------------------------------------------------------------------
// Feature photo for an imported draft (see cover.js); replaceable later
// ---------------------------------------------------------------------------
export function makeBanner(title, category, blocks) {
  return makeCover({ title, category, blocks });
}
