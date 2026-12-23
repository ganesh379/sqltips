// Firebase web config for project sqltips-a8307 ("SQL Tips Admin" web app).
// These values are public identifiers, not secrets: access is enforced by
// Firebase Authentication plus firestore.rules / storage.rules / the
// publish function, which all allow only the addresses in ADMIN_EMAILS.
export const firebaseConfig = {
  apiKey: 'AIzaSyDAt4QpSKO5o6K9Wldfix1oop1l-VkrwWc',
  authDomain: 'sqltips-a8307.firebaseapp.com',
  projectId: 'sqltips-a8307',
  storageBucket: 'sqltips-a8307.firebasestorage.app',
  messagingSenderId: '793384983282',
  appId: '1:793384983282:web:93502b685ac682a3cc0e6b',
};

// Keep in sync with firestore.rules, storage.rules and functions/index.js
export const ADMIN_EMAILS = ['ganeshpudi12@gmail.com'];

export const FUNCTIONS_REGION = 'us-central1';

// Drafts written by the scheduled writing assistant (Claude Code cloud
// routines) are committed as JSON files to this branch of the public repo.
// The admin only reads them; importing turns one into a normal draft.
export const DRAFTS = {
  repo: 'ganesh379/sqltips',
  branch: 'sqltips-drafts',
  dir: '_drafts',
};

// Local testing with `firebase emulators:start` (hosting on port 5000),
// or any URL with ?emulators
export const USE_EMULATORS =
  (location.hostname === '127.0.0.1' || location.hostname === 'localhost') &&
  (location.port === '5000' || new URLSearchParams(location.search).has('emulators'));
