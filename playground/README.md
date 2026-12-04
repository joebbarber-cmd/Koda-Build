# Guided planning playground

Local-only prototype for the workflow after date selection. It reuses the live ranking UI and scoring model with a browser-local mock database. It does not connect to Firebase or change real picks.

Run from this repository:

```sh
node playground/serve.mjs
```

Open http://127.0.0.1:5180/playground/#plan.

- Preview as Joe or Molly to try their own questions and see both answers together.
- Preview a chosen date switches between the three current mutual matches: dinner/drinks at home, Palm Beach sleepover, or sunset cruise.
- Each date gets context-specific questions. The catalog includes all seven production date ideas.
- Start at ranking runs through both rankings before planning. Show chosen date skips directly to the example winner.
- Answers save in this browser's local storage and remain separate for each chosen date and person. They do not sync between devices in this prototype.
- Refresh after source changes; there is no build step or hot reload.

Checks: `node --test playground/questions.test.mjs`.
