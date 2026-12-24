import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getKnowledgeBase, getCurrentKnowledgeStatus, parseKnowledgeCsv } from './src/server/sheets.js';
import { consultSommelier } from './src/server/sommelier.js';
import type { ChatRequest } from './src/shared/types.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

const app = express();

// Trust reverse proxies (Render, Cloud Run, etc.)
app.set('trust proxy', 1);

app.use(express.json({ limit: '1mb' }));

// Simple in-memory rate limiter per IP (30 requests/minute)
const rateLimitMap = new Map<string, number[]>();
const RATE_WINDOW_MS = 60 * 1000;
const MAX_REQUESTS_PER_MIN = 30;

function rateLimiter(req: express.Request, res: express.Response, next: express.NextFunction): void {
  const clientIp = (req.headers['x-forwarded-for'] as string)?.split(',')[0].trim() ||
                   req.socket.remoteAddress ||
                   'unknown';
  const now = Date.now();
  const times = (rateLimitMap.get(clientIp) || []).filter(t => now - t < RATE_WINDOW_MS);

  if (times.length >= MAX_REQUESTS_PER_MIN) {
    res.status(429).json({
      error: 'Слишком много запросов. Пожалуйста, подождите немного перед следующим обращением.',
    });
    return;
  }

  times.push(now);
  rateLimitMap.set(clientIp, times);
  next();
}

/**
 * Health check endpoint for Render / monitoring
 */
app.get('/health', (_req, res) => {
  res.status(200).json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
    environment: isProduction ? 'production' : 'development',
  });
});

/**
 * Knowledge base status endpoint
 * Accepts ?refresh=true to force re-fetch from Google Sheets
 */
app.get('/api/knowledge-status', async (req, res) => {
  const forceRefresh = req.query.refresh === 'true' || req.query.refresh === '1';
  try {
    const { status } = await getKnowledgeBase(forceRefresh);
    res.json(status);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    res.status(500).json({
      status: 'error',
      rowCount: 0,
      lastFetched: null,
      categories: [],
      errorMessage: message,
    });
  }
});

/**
 * Chat consultation endpoint
 */
app.post('/api/chat', rateLimiter, async (req, res) => {
  try {
    const body = req.body as ChatRequest;

    if (!body || typeof body.message !== 'string') {
      res.status(400).json({ error: 'Поле message обязательно и должно быть строкой' });
      return;
    }

    const trimmedMessage = body.message.trim();
    if (trimmedMessage.length === 0) {
      res.status(400).json({ error: 'Сообщение не может быть пустым' });
      return;
    }

    if (trimmedMessage.length > 3000) {
      res.status(400).json({
        error: `Сообщение превышает лимит в 3000 символов (сейчас: ${trimmedMessage.length})`,
      });
      return;
    }

    // Check knowledge base availability
    const { rows, status } = await getKnowledgeBase(false);

    if (status.status !== 'ok' || rows.length === 0) {
      res.status(503).json({
        error: 'База знаний Google Sheets в данный момент недоступна. Сомелье не может консультировать без актуальных данных магазина. Пожалуйста, откройте доступ к таблице по ссылке и нажмите «Повторить».',
        status: 'unavailable',
        errorMessage: status.errorMessage,
      });
      return;
    }

    // Validate and sanitize history turns
    const sanitizedHistory = Array.isArray(body.history)
      ? body.history
          .filter(h => h && (h.sender === 'user' || h.sender === 'sommelier') && typeof h.text === 'string')
          .map(h => ({
            sender: h.sender,
            text: h.text.slice(0, 3000),
          }))
          .slice(-12)
      : [];

    const response = await consultSommelier({
      userMessage: trimmedMessage,
      selectedCategory: typeof body.selectedCategory === 'string' ? body.selectedCategory : undefined,
      history: sanitizedHistory,
      knowledgeRows: rows,
    });

    res.json(response);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : String(err);
    const isQuota = msg.includes('квота') || msg.includes('429');
    const statusCode = isQuota ? 429 : 500;
    res.status(statusCode).json({ error: msg });
  }
});

// Setup Vite middleware in dev or static files in production
async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`[Coffee Sommelier] Server running at http://${HOST}:${PORT} (${isProduction ? 'prod' : 'dev'})`);
  });
}

startServer().catch(err => {
  console.error('[Coffee Sommelier] Fatal server error:', err);
  process.exit(1);
});
