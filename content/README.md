# Content

The topics and their original questions live in the database. This folder holds what is layered on
top of them, so nothing in the database has to change.

| File | What it does |
|---|---|
| `levels.json` | English level of each database question, keyed by topic ID and question code |
| `corrections.json` | Replacement wording for a question, keyed by question code |
| `topics.json` | Introduction for each topic, and replacement vocabulary or example sentences where the database had gaps |
| `drafts/*.json` | New questions. They appear on the site only when `status` is `"published"` |

Levels are an editorial estimate, not a formal CEFR assessment.

## Adding questions in a batch

1. Save a file in `content/drafts/`, for example from a question generator:

   ```json
   {
     "items": [
       { "topic": "pets", "level": "A1", "text": "Do you like dogs?", "status": "draft" }
     ]
   }
   ```

   Optional fields: `followUps`, `subtopic`, `vocabulary`, `purpose`, `grammar`, `audience`, `modelResponse`.
2. Add the file to `src/data/drafts.ts`.
3. `npm run content:check` finds duplicates, near duplicates and wording problems.
4. Read `content/REVIEW.md` (`npm run content:review`), and edit or delete anything you don't want.
5. `npm run content:publish -- content/drafts/your-file.json`, then commit and deploy.
