// Publishes changed files to Firebase Hosting through the Hosting REST API:
// new version = the live version's files + our changes, then release it.
// Only the changed files are uploaded; everything else is reused by hash.
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import { GoogleAuth } from 'google-auth-library';

const API = 'https://firebasehosting.googleapis.com/v1beta1';
const auth = new GoogleAuth({ scopes: ['https://www.googleapis.com/auth/cloud-platform'] });

async function call(method, url, body, raw) {
  const client = await auth.getClient();
  const res = await client.request({
    method, url,
    data: body,
    headers: raw ? { 'Content-Type': 'application/octet-stream' } : undefined,
    responseType: 'json',
    retry: true,
  });
  return res.data;
}

export async function liveVersion(site) {
  const channel = await call('GET', `${API}/sites/${site}/channels/live`);
  return channel.release.version.name;            // sites/<site>/versions/<id>
}

export async function listFiles(version) {
  const files = {};
  let pageToken = '';
  do {
    const page = await call('GET', `${API}/${version}/files?pageSize=10000${pageToken ? `&pageToken=${pageToken}` : ''}`);
    for (const f of page.files || []) files[f.path] = f.hash;
    pageToken = page.nextPageToken || '';
  } while (pageToken);
  return files;
}

// changes: Map(path -> string | Buffer | null)   null deletes the file
export async function deploy(site, changes, message) {
  const current = await liveVersion(site);
  const { config } = await call('GET', `${API}/${current}`);
  const files = await listFiles(current);

  const uploads = new Map();
  for (const [path, content] of changes) {
    if (content === null) { delete files[path]; continue; }
    const gz = gzipSync(Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8'), { level: 9 });
    const hash = createHash('sha256').update(gz).digest('hex');
    files[path] = hash;
    uploads.set(hash, gz);
  }

  const version = await call('POST', `${API}/sites/${site}/versions`, { config, labels: { 'deployment-tool': 'sqltips-admin' } });
  const entries = Object.entries(files);
  let uploadUrl = '';
  const required = new Set();
  for (let i = 0; i < entries.length; i += 1000) {
    const res = await call('POST', `${API}/${version.name}:populateFiles`, { files: Object.fromEntries(entries.slice(i, i + 1000)) });
    uploadUrl = res.uploadUrl || uploadUrl;
    for (const h of res.uploadRequiredHashes || []) required.add(h);
  }
  for (const hash of required) {
    const body = uploads.get(hash);
    if (!body) throw new Error(`Hosting asked for a file this publish did not change (${hash.slice(0, 12)}); try again.`);
    await call('POST', `${uploadUrl}/${hash}`, body, true);
  }
  await call('PATCH', `${API}/${version.name}?updateMask=status`, { status: 'FINALIZED' });
  await call('POST', `${API}/sites/${site}/releases?versionName=${encodeURIComponent(version.name)}`, { message });
  return { version: version.name, uploaded: required.size, files: entries.length };
}
