# Date Night Swipe

- Landing/setup: https://kodabuild.com/dates/
- Joe: https://kodabuild.com/dates-joe/
- Molly: https://kodabuild.com/dates-molly/

GitHub Pages serves these three shells, shared styles, and app.js. The Koda Build homepage is independent. The seven existing card photographs are bundled in app.js.

Firebase project: `date-night-swipe-f4424` (anonymous Authentication and Firestore). Publish `firestore.rules` through the Firebase console when changing data permissions. The Firebase web configuration is intentionally public; security is enforced by Firestore rules.

## Personal pages and calendar rounds

Set up the pair on Joe's page once, then send Molly her private setup link. Each page stores its own capability in that browser and removes the secret from the address bar. Bookmark the clean personal page. On another device, use the original private setup link again. Clearing browser storage requires reconnecting with that link. Joe's original browser keeps Molly's setup link in a collapsed panel.

Either person can add a calendar date. All dates appear on both pages through a Firestore subscription. Each date has separate picks, submission state, matches, and local drafts. December 4, 2026 is created first. Dates with existing submissions are opened without resetting them. Reswipe immediately resets the local cards and saves only that person's reset in the background. Finishing all seven cards automatically submits or resubmits. The other person's votes stay hidden until both have submitted for that date.

Collections:
- `datePairs/{pair}` immutable pair owner; private member capability claims underneath.
- `datePairLinks/{token}` immutable unguessable role capabilities; no listing.
- `datePairs/{pair}/rounds/{YYYY-MM-DD}` date metadata, role-specific submission flags/timestamps.
- `datePairs/{pair}/rounds/{day}/votes/{role}` role-owned picks.

The earlier `/dates/#round=...&key=...` links remain supported against their original `dateRounds` collection. Those records are preserved independently; they are not silently moved into a calendar round. The original ChatGPT-hosted app and records are not modified.

Validation: `node --check dates/app.js`; browser checks for both personal pages, auto-submit, matching, new-date synchronization, previous-date retrieval, clean bookmark restoration, and immediate Reswipe. Backend integration checks use separate anonymous identities to verify privacy, role ownership, and round isolation.
