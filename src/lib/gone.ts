// Pages in other languages were withdrawn. They answer "410 Gone", which tells search engines
// the removal is deliberate. There is no equivalent English page to redirect to.
export function gone() {
  const html = `<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>Page removed | ConvoMundo</title></head><body style="font-family:system-ui,sans-serif;max-width:34rem;margin:4rem auto;padding:0 1rem;color:#181a24;line-height:1.6"><h1>This page has been removed</h1><p>ConvoMundo now focuses on English conversation practice.</p><p><a href="/topics" style="color:#4f60d7">Browse English conversation topics</a></p></body></html>`;
  return new Response(html, { status: 410, headers: { "content-type": "text/html; charset=utf-8" } });
}
