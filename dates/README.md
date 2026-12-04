# Date Night Swipe

Permanent pages:
- Joe: https://kodabuild.com/dates-joe/
- Molly: https://kodabuild.com/dates-molly/
- Landing: https://kodabuild.com/dates/

These pages intentionally open directly without accounts, setup links, or role selection. Anyone with either URL can use that person's page. Firebase anonymous authentication runs silently. The shared pair and role capabilities in app.js are public routing configuration, not private credentials.

## Calendar behavior

Firestore's `datePairs/{pair}/rounds` collection controls available date nights. Both pages subscribe to it. They open the most recent calendar date automatically, irrespective of a prior visit's selection. Adding a new latest date in the backend updates both pages. The older rounds remain available under **Past date nights** at the bottom. Each round stores separate picks and submission states. Reswipe immediately shows fresh cards and resets only that person's picks for the selected date. The final swipe submits automatically; matches appear when both people have submitted that date.

No date creation or setup controls appear in the public UI. For future additions, use `node dates/add-date.mjs YYYY-MM-DD` from this repository, or add an equivalent round document through the Firebase console. Existing dates are opened or left untouched; the helper refuses to overwrite one.

Firebase project: `date-night-swipe-f4424` (Spark plan, anonymous Authentication and Firestore). The security rules are in `firestore.rules`; publish changes through Firebase. Existing older `/dates/#round=...&key=...` links continue to use their original records. The original ChatGPT-hosted app is untouched.

GitHub Pages serves three small shells, shared styles, and app.js. The Koda Build homepage is independent. All seven existing card photographs and ideas remain in app.js. Test fixtures use a separate pair; the real December 4 round is not populated with test votes.
