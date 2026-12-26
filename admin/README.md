# SQL Tips Admin

Write, preview and publish posts at **https://sqltips.in/admin/**, from a phone or a computer.

## Signing in

- Username: the admin email in `admin/config.js` (`ganeshpudi12@gmail.com`).
- Password: the one you set for that user in the Firebase console
  (Authentication → Users). Change it any time from **Account** in the admin.
- First sign-in only: click **Send verification email**, open the link in the
  email, then click **I've verified it**. Publishing and saving need a verified address.
- Forgot the password? Use **Forgot password?** on the sign-in screen.

## Writing a post

1. **+ New post**, type the title (the URL is generated from it; you can edit
   it until the first publish).
2. Add a **feature photo** (drag and drop or click; 1200×630 or larger) and
   describe it in the box under the photo.
3. Write in the editor. Press **+** (or click the empty space below the last
   block) for: Heading, List (bulleted / numbered / checklist), **Code**
   (SQL, PL/SQL, PostgreSQL, Shell; Tab indents), **Image** (uploaded and
   resized automatically), **Table**, **Callout** (note / tip / warning /
   important), Quote, Divider and YouTube/Vimeo embeds. Select text for bold,
   italic, links, `inline code` and highlight.
4. On the right: category, tags, meta description (the Google preview updates
   as you type), the checklist, and up to 3 **related tutorials**.
5. **Preview** shows the real page at phone, tablet and desktop widths.
6. **Publish** puts it live in under a minute: the post page, its category
   page, the author page, the homepage grid and topic counts, every sidebar's
   "Latest posts", the sitemap and site search are all updated.

Drafts save automatically (and with Ctrl/Cmd+S). Editing a published post shows
"unpublished changes" until you click **Update live post**. **Unpublish** takes it
off the site and keeps it as a draft.

## Several posts at once

Every post on the Posts page has a tick box and its own **Delete** button. Tick a few (or
**Select all**) and a bar appears at the bottom:

- **Publish** puts them all on the site in **one release**, so the site is never
  half-updated and ten posts take about as long as one. A post that is not ready
  does not stop the others: you get a list of what was missing from each.
- **Schedule…** sets a date and time for all of them (see below).
- **Unpublish** takes the live ones off the site; they stay here as drafts.
- **Delete** removes them for good. Anything that is live comes off the site
  first, so no page is ever left up with nothing behind it. With more than one
  live article you have to type DELETE, and it cannot be undone.

Up to 25 go in one release; more than that is split into groups automatically.
Changing the filter clears the ticks, so you can never act on a post you can no
longer see. Existing articles (the ones that came from WordPress) can be deleted
but not published or scheduled: they are files, not drafts. Their addresses are
kept in `/removed-posts.json`, so a later `firebase deploy` removes the files
from the repository folder too instead of putting them back online.

## Scheduling

**Schedule publishing…** in a post's sidebar, or **Schedule…** on the bulk bar,
sets when it goes live. Times are **India Standard Time** whatever time zone
your phone is in. Pick a date and a time, or use **Tomorrow 8:00 AM**,
**Tomorrow 6:00 PM** or **Next Tuesday 8:00 AM**.

Scheduling several at once offers **Space them a day apart**, which is usually
what you want: one article a day reads as a habit, four in one morning reads as
a dump.

Your browser does not need to be open. A function on the server checks every
five minutes and publishes anything whose time has come, so a post appears
within five minutes of the time you set. You can keep editing a scheduled
draft; whatever is saved at that moment is what goes live.

The post shows **Scheduled** with its time until then. If something was missing
when its turn came it shows **Schedule failed** with the reason, and stays a
draft — it is never published half-finished and never retried blindly.
**Cancel the schedule** stops it; publishing by hand clears it too.

## Daily drafts from the writing assistant

Two Claude Code cloud routines (on your Claude subscription) research and write
one tutorial each day: **Oracle at 7:00 AM IST** and **PostgreSQL at 6:00 PM IST**.
They pick a real search phrase (Google autocomplete), read the official docs,
run PostgreSQL examples on a real PostgreSQL to capture actual output, and save
the article as JSON on the `sqltips-drafts` branch of the GitHub repo. Nothing is
published automatically.

1. Open the admin: **Ready to review** lists new drafts.
2. **Import** turns one into a normal draft with a generated feature image
   (replace it with your own any time) and the assistant's notes: the target
   search phrase and the sources it used.
3. Read it, check the facts, run the Oracle examples (they are written from the
   docs, not executed), edit, then **Publish**.

Manage, pause or edit the routines at https://claude.ai/code/routines. The
instructions they follow are in `_tools/writer/WRITER_PROMPT.md` (update the
routine too if you change them).

## Sharing on LinkedIn

### One tap

Every live article has a blue **Share** button: on the Posts page, on the
LinkedIn page, and in a published post's sidebar. It opens LinkedIn with the
post **already written in the box** — read it, change anything you want, press
Post. The same text goes on your clipboard at the same time, so if LinkedIn
ever opens empty (it can, with very long text, or if you were signed out) you
just paste.

The text is the one you edited in the kit if you edited one, otherwise the kit
written for that article, otherwise a short post built from the article's title
and description. The article link is always inside the post, tagged
`utm_source=linkedin&utm_medium=post`, so Google Analytics shows what it brings.

After you share, the row offers **✓ Mark posted** so it drops off the to-do
list in one more tap. The card at the top of the Posts page, **Share next on
LinkedIn**, always shows the oldest article you have not posted yet.

### The full kit

**LinkedIn** on the Posts page (or **Open LinkedIn kit** in a published post's
sidebar) lists every live article with what is still to share; "Up next" is a
good one to post today. Use the kit when you want the carousel PDF or the
link-in-first-comment approach rather than a straight share.

First choose where the article link goes (remembered per article):
**Link in post** (default) puts the link at the end of the post so LinkedIn
shows the feature photo as a clickable card, the most direct way to get
visits; **Carousel + link in comment** keeps the post link-free (wider reach)
and uses the carousel PDF. Google Analytics shows them as `linkedin / post`
and `linkedin / comment`, so after a few weeks you can see which brings more
readers. The kit also warns when the text contains something LinkedIn would
turn into a link to another website (like `p.id`), and copies the post with
its blank lines kept.

Each article's kit has four steps:

1. **Post text**: written for that article (edit it freely; changes are saved,
   and **Reset to suggested text** brings the original back). The box under it
   shows the first lines people see before "…see more". **Copy post text**, then
   **Open LinkedIn** and paste.
2. **Carousel PDF**: slides drawn from the article. In the LinkedIn post box
   choose **Add a document**, upload the PDF and give it a short title. On a
   phone, **Share PDF…** sends it straight to another app.
3. **First comment**: the article link, tagged (`utm_source=linkedin`) so Google
   Analytics shows visits from LinkedIn. Add it as the first comment right
   after posting; links inside the post itself get shown to fewer people.
4. **Mark as posted** once it is out, so it leaves the to-do list.

Nothing here connects to your LinkedIn account; you post by hand.

Where the text comes from: `admin/linkedin/library.json` (written for the
existing articles), the `linkedin` field the writing assistant adds to each
new draft, or, if neither exists, an automatic draft built from the article's
headings (read and personalise it before posting). Edits and posted dates are
stored in Firestore (`linkedin` collection). Corrections spotted in older
articles while writing the library are listed in
`_tools/reports/article-corrections.md`.

## How it works

| Part | Where |
|---|---|
| Admin page | `admin/` (Firebase Auth, Firestore drafts, Cloud Storage images) |
| Page renderer (shared by preview, publish and sync) | `admin/lib/render.mjs`, `admin/lib/site-update.mjs` |
| Site chrome for new posts | `admin/lib/post-shell.tpl`, rebuilt by `node _tools/build_post_shell.mjs` |
| Publish / unpublish | `functions/index.js` (callable, admin only) → Firebase Hosting API |
| Bulk publish / unpublish | `adminPublishMany` / `adminUnpublishMany`, one release per batch |
| Delete, one or many | `adminDeleteMany`: takes live posts down, then deletes the stored text |
| Scheduled publishing | `publishScheduled` (Cloud Scheduler, every 5 minutes, IST) |
| Access rules | `firestore.rules`, `storage.rules` (admin email + verified) |
| Deploys from this PC | `firebase deploy` first runs `_tools/admin_sync.mjs`, which pulls admin-published posts from the live site into this folder so a manual deploy never removes them |

After changing the site template (CSS version, header, footer), run
`node _tools/build_post_shell.mjs` before deploying so new posts match.

## Testing locally

Uses the Firebase emulators (Java 21+): `firebase emulators:start`, then open
http://127.0.0.1:5000/admin/. Publishing in the emulator writes into the local
folder instead of the live site, so run it on a copy of the site.
