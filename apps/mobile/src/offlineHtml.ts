export const OFFLINE_HELLO_WORLD_HTML = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
    <title>App 1 — Offline Hello World</title>
    <style>
      body {
        margin: 0;
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 24px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: #0f172a;
        color: #f8fafc;
        text-align: center;
      }
      .card {
        max-width: 380px;
        padding: 32px 24px;
        border-radius: 20px;
        background: #1e293b;
        border: 1px solid rgba(148, 163, 184, 0.25);
      }
      h1 { margin: 0 0 12px; font-size: 32px; }
      p { margin: 0; color: #94a3b8; line-height: 1.5; font-size: 15px; }
      .tag {
        display: inline-block;
        margin-bottom: 16px;
        padding: 4px 10px;
        border-radius: 999px;
        background: rgba(56, 189, 248, 0.15);
        color: #38bdf8;
        font-size: 12px;
        font-weight: 600;
      }
    </style>
  </head>
  <body>
    <div class="card">
      <div class="tag">Bundled Offline Fallback</div>
      <h1>Hello, World!</h1>
      <p>Your native WebView shell is working. Start the web dev server or configure EXPO_PUBLIC_WEB_URL to load the live web app.</p>
    </div>
  </body>
</html>`;
