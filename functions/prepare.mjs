// Copies the renderer shared with the admin page (admin/lib) into the
// functions source before deploy / emulator start (see firebase.json).
import { cpSync, mkdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
mkdirSync(join(here, 'lib'), { recursive: true });
for (const f of ['render.mjs', 'lesson-links.mjs', 'lists.mjs', 'site-update.mjs', 'post-shell.tpl']) {
  cpSync(join(here, '..', 'admin', 'lib', f), join(here, 'lib', f));
}
console.log('functions/lib: shared renderer copied from admin/lib');
