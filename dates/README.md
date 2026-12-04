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

## Submission transport

One-shot reads and atomic writes use authenticated HTTPS through `firestore-http.mjs`, with an eight-second request timeout. They use the same Firebase ID token and Firestore rules as the SDK. The realtime date subscription uses forced long polling to avoid buffered streaming connections. A successful commit confirms the submission immediately; match loading is separate, and a failed result read does not mark a confirmed save as unsaved. Confirmed own picks are reused rather than reread.

Validation: `node --test tests/firestore-http.test.mjs`; browser test of Molly submitting first, Joe submitting second, partner updates, and resubmission, using a separate pair.

## Ranking and the final date

Once both people finish swiping, mutual matches can be ranked using mini photo cards. All mutual matches start in a prefilled list. Drag to reorder, or select one card and tap another position. Keyboard users can also use the arrow keys on a focused card. Only the first three are submitted for points; there are no blank slots. Rankings award 3, 2, and 1 points. Two mutual matches require two ranked cards; a single mutual match wins automatically. Ranking ballots stay hidden from the other role until both have submitted valid rankings.

Both pages calculate the same winning card from the saved ballots. If the highest scores tie, Molly’s higher-ranked choice among the tied dates wins: “Tie goes to the wife ;)”. There is no additional voting step. The result survives reloads. Changing swipe sets or ranking orders invalidates ballots that no longer apply. Results remain separate for every calendar date.

Ranking ballots live at `datePairs/{pair}/rounds/{day}/rankings/{role}` (older `finalVotes` records are retained for compatibility but no longer used by this UI). Each write updates that role’s existing timestamp so the other page refreshes automatically. Votes are checked against the current swipe and ranking snapshots by Firestore rules. Legacy hash links keep their earlier swipe-only comparison flow.

Validation:
- `node --test tests/*.test.mjs`
- `node tests/ranking-firestore.integration.mjs` (creates an isolated test pair)
- Browser checks: drag and tap placement, submitting both rankings, shared winner, editing rankings, Molly’s tie preference, reload, and phone-width layout.
