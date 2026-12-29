// Fail-closed HTTP 410 Gone boundary for de-published public Recon Salon routes.
// Keeps source files preserved in Git while ensuring zero Recon Salon / THOMA surfaces
// are served on public domains (td613.com / Vercel) during private local research & redesign.

export const RECON_SALON_DEPUBLISHED_SCHEMA = 'td613.recon-salon.depublished/v1';

const DEPUBLISHED_HTML = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="robots" content="noindex, nofollow, noarchive">
  <meta name="referrer" content="no-referrer">
  <title>410 Gone — TD613</title>
  <style>
    :root { color-scheme: dark; }
    * { box-sizing: border-box; }
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 24px;
      background: #060a0d;
      color: #e6ecf2;
      font-family: system-ui, -apple-system, sans-serif;
    }
    main {
      max-width: 520px;
      padding: 28px;
      border: 1px solid rgba(218, 172, 88, 0.28);
      border-radius: 12px;
      background: rgba(12, 18, 25, 0.94);
    }
    .eyebrow {
      margin: 0 0 8px;
      font: 700 11px/1.2 ui-monospace, SFMono-Regular, Consolas, monospace;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #daac58;
    }
    h1 { margin: 0 0 10px; font-size: 22px; }
    p { margin: 0 0 12px; color: #9fb0c2; line-height: 1.55; font-size: 14px; }
    a { color: #76ead4; text-underline-offset: 3px; }
  </style>
</head>
<body>
  <main>
    <p class="eyebrow">TD613 · PUBLIC SURFACE OFFLINE (HTTP 410)</p>
    <h1>Recon Salon is not publicly deployed</h1>
    <p>This surface has been intentionally removed from public web publication while private local research and redesign continue offline.</p>
    <p><a href="/wild-field/">Return to Wild Field</a></p>
  </main>
</body>
</html>
`;

export function reconSalonDepublishedHandler(req, res) {
  const accept = String(req?.headers?.accept || req?.headers?.Accept || '').toLowerCase();
  const wantsHtml = accept.includes('text/html');

  res.statusCode = 410;
  res.setHeader('Cache-Control', 'no-store, max-age=0');
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');

  if (wantsHtml) {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.end(DEPUBLISHED_HTML);
    return;
  }

  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.end(JSON.stringify({
    schema: RECON_SALON_DEPUBLISHED_SCHEMA,
    ok: false,
    status: 410,
    error: {
      code: 'recon-salon-depublished',
      message: 'Recon Salon is intentionally offline on public web surfaces during private local research and redesign.',
    },
    public_deployment_active: false,
    source_preserved_in_git: true,
  }));
}

export default reconSalonDepublishedHandler;
