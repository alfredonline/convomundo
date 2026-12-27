# ConvoMundo

ConvoMundo is a Next.js app for language teachers and learners. It serves conversation topics, questions, vocabulary, and classroom-ready prompts from MongoDB.

## Stack

- Next.js App Router
- React 19
- Tailwind CSS 4
- MongoDB with Mongoose
- Formspree for the contributor form

## Local development

Install dependencies:

```bash
npm install
```

Create a root `.env.local` file:

```env
MONGODB_URI=mongodb://localhost:27017/convomundo
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Run the development server:

```bash
npm run dev
```

The app will be available at `http://localhost:3000`.

## Available routes

- `/`, `/topics`, `/languages`
- `/{code}` (language hub), for example `/en`
- `/{code}/conversation-topics` and `/{code}/conversation-topics/{slug}` (plus `/words`)
- `/{code}/categories/{category}`
- `/teaching-tools`, `/teaching-tools/question-generator`
- `/about`, `/work-with-us`
- `/api/topics?lang=English`, `/api/topics/:id`, `/api/languages`

Old `/topic/{language}/{id}` addresses redirect permanently to the new ones.

## Adding a topic

New topics get a readable address from their title. To choose the address or the category, add the
topic's database ID to `src/data/topic-registry.ts`. Do not change a slug once it is published.
A topic document with `draft: true` is not shown.

## Checks

```bash
npm run typecheck
npm test
```

## Build for production

```bash
npm run build
npm start
```

## Environment variables

| Variable | Required | Description |
|----------|----------|-------------|
| `MONGODB_URI` | Yes | MongoDB connection string used by the app and API routes |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Base URL for canonical metadata |

## Notes

- The app now fetches topic data server-side through the shared Mongo data layer and exposes matching Next.js API routes for client or external access.
