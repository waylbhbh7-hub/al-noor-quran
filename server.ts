import express, { Request, Response } from 'express';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const isProd = process.env.NODE_ENV === 'production';

// Team contact configuration (kept strictly on the backend)
const TEAM_CONFIG = {
  teamName: 'Web Development Team',
  manager: 'المهندس إسلام وائل',
  supervisionArabic: 'إشراف وإدارة المهندس إسلام وائل',
  facebookUrl: 'https://www.facebook.com/profile.php?id=61595039707134',
  whatsappNumber: '01280995213',
  whatsappUrl: 'https://wa.me/201280995213?text=%D8%A7%D9%84%D8%B3%D9%84%D8%A7%D9%85%20%D8%B9%D9%84%D9%8A%D9%83%D9%85%20%D9%88%D8%B1%D8%AD%D9%85%D8%A9%20%D8%A7%D9%84%D9%84%D9%87%D8%8C%20%D8%AA%D9%88%D8%A7%D8%B5%D9%84%20%D8%A8%D8%AE%D8%B5%D9%88%D8%B5%20%D8%AA%D8%B7%D8%A8%D9%8A%D9%82%20%D9%85%D9%86%D8%B5%D8%A9%20%D8%A7%D9%84%D9%86%D9%88%D8%B1',
};

app.use(express.json());

// Redirect route to Facebook profile (Team: Web Development Team)
app.get('/api/social/facebook', (_req: Request, res: Response) => {
  res.redirect(302, TEAM_CONFIG.facebookUrl);
});

// Redirect route to WhatsApp of Web Development Team Manager (Eng. Islam Wael)
app.get('/api/social/whatsapp', (_req: Request, res: Response) => {
  res.redirect(302, TEAM_CONFIG.whatsappUrl);
});

// Backend API endpoint for team metadata & rights statement
app.get('/api/team-info', (_req: Request, res: Response) => {
  res.json({
    success: true,
    teamName: TEAM_CONFIG.teamName,
    manager: TEAM_CONFIG.manager,
    supervision: TEAM_CONFIG.supervisionArabic,
    statement: `جميع حقوق النشر والملكية الفكرية والتطوير محفوظة لفريق تطوير الويب (${TEAM_CONFIG.teamName}) بإشراف وإدارة ${TEAM_CONFIG.manager}`,
    facebookRoute: '/api/social/facebook',
    whatsappRoute: '/api/social/whatsapp',
    apkDownloadRoute: '/api/download/apk',
    apkDirectUrl: '/AlNoor-Quran.apk',
    apkVersion: '2.6.0',
    version: '2.6.0',
    releaseYear: 2026,
  });
});

// Helper function to serve the real, signed APK file with proper HTTP headers
function serveApkFile(res: Response, downloadFileName = 'AlNoor-Quran-v2.6.0.apk') {
  const possiblePaths = [
    path.resolve(__dirname, 'dist/AlNoor-Quran.apk'),
    path.resolve(__dirname, 'public/AlNoor-Quran.apk'),
    path.resolve(__dirname, 'dist/AlNoor-Quran-v2.6.0.apk'),
    path.resolve(__dirname, 'public/AlNoor-Quran-v2.6.0.apk'),
    path.resolve(__dirname, 'dist/AlNoor-Quran-v2.5.0.apk'),
    path.resolve(__dirname, 'public/AlNoor-Quran-v2.5.0.apk'),
  ];

  // Always pick the most recently updated APK that exists
  const existing = possiblePaths
    .filter((p) => fs.existsSync(p))
    .map((p) => ({ path: p, mtimeMs: fs.statSync(p).mtimeMs }))
    .sort((a, b) => b.mtimeMs - a.mtimeMs);

  const resolvedPath = existing[0]?.path;

  if (!resolvedPath) {
    res.status(404).send('APK file is currently being prepared. Please try again in a few moments.');
    return;
  }

  const stat = fs.statSync(resolvedPath);
  res.setHeader('Content-Type', 'application/vnd.android.package-archive');
  res.setHeader('Content-Disposition', `attachment; filename="${downloadFileName}"`);
  res.setHeader('Content-Length', stat.size.toString());
  res.setHeader('Cache-Control', 'no-cache, no-store, must-revalidate');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');

  const fileStream = fs.createReadStream(resolvedPath);
  fileStream.pipe(res);
}

// Dedicated Android APK file direct download endpoint
app.get('/api/download/apk', (_req: Request, res: Response) => {
  serveApkFile(res, 'AlNoor-Quran-v2.6.0.apk');
});

// Direct APK endpoints with exact MIME type
app.get('/AlNoor-Quran.apk', (_req: Request, res: Response) => {
  serveApkFile(res, 'AlNoor-Quran-v2.6.0.apk');
});

app.get('/alnoor-quran.apk', (_req: Request, res: Response) => {
  serveApkFile(res, 'AlNoor-Quran-v2.6.0.apk');
});

app.get('/AlNoor-Quran-v2.6.0.apk', (_req: Request, res: Response) => {
  serveApkFile(res, 'AlNoor-Quran-v2.6.0.apk');
});

app.get('/AlNoor-Quran-v2.5.0.apk', (_req: Request, res: Response) => {
  serveApkFile(res, 'AlNoor-Quran-v2.6.0.apk');
});

// Serve bundled offline Adhan MP3 assets reliably in both dev and production
app.use(
  '/audio',
  express.static(path.resolve(__dirname, 'public/audio'), {
    setHeaders: (res, filePath) => {
      if (filePath.toLowerCase().endsWith('.mp3')) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);
app.use(
  '/audio',
  express.static(path.resolve(__dirname, 'dist/audio'), {
    setHeaders: (res, filePath) => {
      if (filePath.toLowerCase().endsWith('.mp3')) {
        res.setHeader('Content-Type', 'audio/mpeg');
        res.setHeader('Accept-Ranges', 'bytes');
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      }
    },
  })
);

// Strict allow-list validator for mp3quran audio URLs (prevents arbitrary URL proxying)
function isAllowedAudioUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return null;
    if (parsed.username || parsed.password || parsed.port) return null;
    const host = parsed.hostname.toLowerCase();
    const isAllowedHost = host === 'cdn.mp3quran.net' || /^server\d+\.mp3quran\.net$/.test(host);
    if (!isAllowedHost) return null;
    if (!parsed.pathname.toLowerCase().endsWith('.mp3')) return null;
    return parsed;
  } catch {
    return null;
  }
}

// Streaming proxy fallback for offline MP3 downloads from mp3quran CDN
app.get('/api/proxy/audio', async (req: Request, res: Response) => {
  const rawUrl = typeof req.query.url === 'string' ? req.query.url : '';
  const targetUrl = isAllowedAudioUrl(rawUrl);
  if (!targetUrl) {
    res.status(400).json({ error: 'Invalid or disallowed audio URL' });
    return;
  }

  const controller = new AbortController();
  res.on('close', () => {
    if (!res.writableEnded) {
      controller.abort();
    }
  });

  try {
    let currentTarget = targetUrl;
    let upstream: globalThis.Response | null = null;
    for (let hop = 0; hop < 3; hop++) {
      const attempt = await fetch(currentTarget.toString(), {
        method: 'GET',
        redirect: 'manual',
        signal: controller.signal,
      });

      if (attempt.status >= 300 && attempt.status < 400) {
        const location = attempt.headers.get('location');
        if (!location) {
          res.status(502).json({ error: 'Invalid upstream redirect' });
          return;
        }
        const resolvedNext = isAllowedAudioUrl(new URL(location, currentTarget).toString());
        if (!resolvedNext) {
          res.status(403).json({ error: 'Disallowed upstream redirect target' });
          return;
        }
        currentTarget = resolvedNext;
        continue;
      }

      upstream = attempt;
      break;
    }

    if (!upstream) {
      res.status(502).json({ error: 'Too many upstream redirects' });
      return;
    }

    if (!upstream.ok || !upstream.body) {
      res.status(upstream.status || 502).json({ error: `Upstream audio error (${upstream.status})` });
      return;
    }

    const contentType = upstream.headers.get('content-type') || 'audio/mpeg';
    if (contentType.includes('text/html')) {
      res.status(502).json({ error: 'Unexpected upstream content type' });
      return;
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    const contentLength = upstream.headers.get('content-length');
    if (contentLength) {
      res.setHeader('Content-Length', contentLength);
    }
    res.setHeader('Cache-Control', 'public, max-age=604800');

    const reader = upstream.body.getReader();
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      if (res.destroyed || controller.signal.aborted) {
        await reader.cancel().catch(() => undefined);
        return;
      }
      if (!res.write(Buffer.from(value))) {
        await new Promise<void>((resolve) => res.once('drain', resolve));
      }
    }
    res.end();
  } catch (err) {
    if (!res.headersSent) {
      const isAbort = err instanceof Error && err.name === 'AbortError';
      if (!isAbort) {
        res.status(502).json({ error: 'Failed to fetch audio from upstream source' });
      }
    } else if (!res.destroyed) {
      res.end();
    }
  }
});

// Health check endpoint
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'healthy', uptime: process.uptime() });
});

async function startServer() {
  if (!isProd) {
    // Development mode: Mount Vite middleware
    // Serve a WebSocket-free /@vite/client shim because HMR is disabled in this environment
    // (Vite 8 still calls transport.connect() inside its default client script).
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.setHeader('Content-Type', 'application/javascript; charset=utf-8');
      res.setHeader('Cache-Control', 'no-store');
      res.send(`
const sheetsMap = new Map();
const linkSheetsMap = new Map();
let lastInsertedStyle;
function updateStyle(id, content) {
  if (linkSheetsMap.has(id)) return;
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    if (!lastInsertedStyle) {
      document.head.appendChild(style);
      setTimeout(() => { lastInsertedStyle = undefined; }, 0);
    } else {
      lastInsertedStyle.insertAdjacentElement('afterend', style);
    }
    lastInsertedStyle = style;
  } else if (style.textContent !== content) {
    style.textContent = content;
  }
  sheetsMap.set(id, style);
}
function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    document.head.removeChild(style);
    sheetsMap.delete(id);
  }
}
function injectQuery(url, queryToInject) {
  if (!url || (url[0] !== '.' && url[0] !== '/')) return url;
  const pathname = url.replace(/[?#].*$/, '');
  const { search, hash } = new URL(url, 'http://vite.dev');
  return pathname + '?' + queryToInject + (search ? '&' + search.slice(1) : '') + (hash || '');
}
function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
class ErrorOverlay extends HTMLElement {}
export { ErrorOverlay, createHotContext, injectQuery, removeStyle, updateStyle };
`);
    });

    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Production mode: Serve static build artifacts
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://0.0.0.0:${PORT} (${isProd ? 'production' : 'development'})`);
  });
}

startServer();
