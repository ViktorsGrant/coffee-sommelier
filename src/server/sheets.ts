import { parse } from 'csv-parse/sync';
import type { KnowledgeRow, KnowledgeStatus } from '../shared/types.js';

export const SPREADSHEET_ID = '1KdO4LnqoMmAYLGJ_gUZrlxyQA9kHotN3l-goq3zJIzQ';
export const SHEET_GID = '418784750';
export const DEFAULT_CSV_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/export?format=csv&gid=${SHEET_GID}`;
export const VIEW_URL = `https://docs.google.com/spreadsheets/d/${SPREADSHEET_ID}/edit#gid=${SHEET_GID}`;

const CACHE_TTL_MS = 60 * 1000; // 60 seconds max cache

interface CacheState {
  rows: KnowledgeRow[] | null;
  timestamp: number;
  lastError: string | null;
  lastAttempt: number;
}

const state: CacheState = {
  rows: null,
  timestamp: 0,
  lastError: null,
  lastAttempt: 0,
};

export function getCsvUrl(): string {
  return process.env.SHEETS_CSV_URL?.trim() || DEFAULT_CSV_URL;
}

/**
 * Parses raw CSV string into validated KnowledgeRow items
 */
export function parseKnowledgeCsv(csvText: string): KnowledgeRow[] {
  if (!csvText || typeof csvText !== 'string' || csvText.trim().length === 0) {
    throw new Error('Пустой CSV-файл');
  }

  // Detect HTML login page or error document
  const trimmed = csvText.trim();
  if (trimmed.startsWith('<!doctype html>') || trimmed.startsWith('<html') || trimmed.includes('ServiceLogin') || trimmed.includes('google.com/signin')) {
    throw new Error('Получен HTML вместо CSV. Таблица закрыта: откройте общий доступ по ссылке в Google Sheets (Режим: Читатель).');
  }

  const rawRecords = parse(csvText, {
    columns: (headers: string[]) => headers.map(h => h.trim().toLowerCase()),
    skip_empty_lines: true,
    trim: true,
    bom: true,
    relax_column_count: true,
  }) as Record<string, string>[];

  if (!Array.isArray(rawRecords) || rawRecords.length === 0) {
    throw new Error('Таблица не содержит строк с данными');
  }

  // Check required column existence
  const first = rawRecords[0];
  const hasCategory = 'category' in first;
  const hasQuestion = 'question' in first;
  const hasAnswer = 'answer' in first;

  if (!hasCategory || !hasQuestion || !hasAnswer) {
    throw new Error(`Некорректные заголовки таблицы. Ожидаются: category, question, answer, tags. Получено: ${Object.keys(first).join(', ')}`);
  }

  const rows: KnowledgeRow[] = rawRecords.map((record, idx) => {
    return {
      rowNumber: idx + 2, // Row 1 is header in Google Sheets, data begins on row 2
      category: record.category?.trim() || 'Без категории',
      question: record.question?.trim() || '',
      answer: record.answer?.trim() || '',
      tags: record.tags?.trim() || '',
    };
  }).filter(r => r.question.length > 0 && r.answer.length > 0);

  if (rows.length === 0) {
    throw new Error('Ни одна строка таблицы не содержит заполненный вопрос и ответ');
  }

  return rows;
}

/**
 * Calculates category breakdown from rows
 */
export function summarizeCategories(rows: KnowledgeRow[]): { name: string; count: number }[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    map.set(row.category, (map.get(row.category) || 0) + 1);
  }
  return Array.from(map.entries()).map(([name, count]) => ({ name, count }));
}

/**
 * Fetches the knowledge base CSV from Google Sheets with caching and strict validation
 */
export async function getKnowledgeBase(forceRefresh = false): Promise<{ rows: KnowledgeRow[]; status: KnowledgeStatus }> {
  const now = Date.now();
  const csvUrl = getCsvUrl();

  // Return cached rows if fresh
  if (!forceRefresh && state.rows && (now - state.timestamp < CACHE_TTL_MS)) {
    return {
      rows: state.rows,
      status: {
        status: 'ok',
        rowCount: state.rows.length,
        lastFetched: new Date(state.timestamp).toISOString(),
        categories: summarizeCategories(state.rows),
        viewUrl: VIEW_URL,
        csvUrl,
        errorMessage: null,
      },
    };
  }

  state.lastAttempt = now;

  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 12000); // 12s timeout

    const response = await fetch(csvUrl, {
      signal: controller.signal,
      headers: {
        'Accept': 'text/csv, text/plain;q=0.9, */*;q=0.8',
        'User-Agent': 'CoffeeSommelier/1.0 (Google AI Studio Build)',
      },
      redirect: 'follow',
    });

    clearTimeout(timeoutId);

    // Validate HTTP response
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} (${response.statusText || 'Ошибка запроса'}) при загрузке таблицы`);
    }

    // Check final URL for login redirect
    const finalUrl = response.url || '';
    if (finalUrl.includes('accounts.google.com') || finalUrl.includes('ServiceLogin')) {
      throw new Error('Таблица требует входа в Google аккаунт. Откройте доступ по ссылке (Режим: Читатель).');
    }

    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('text/html')) {
      const textPreview = await response.text();
      if (textPreview.includes('ServiceLogin') || textPreview.includes('<!doctype') || textPreview.includes('docs-offline')) {
        throw new Error('Таблица недоступна публично: откройте общий доступ по ссылке («Все, у кого есть ссылка» -> «Читатель»).');
      }
      throw new Error(`Неожиданный формат ответа: ${contentType}`);
    }

    const csvText = await response.text();
    const parsedRows = parseKnowledgeCsv(csvText);

    // Success: store in cache
    state.rows = parsedRows;
    state.timestamp = now;
    state.lastError = null;

    return {
      rows: parsedRows,
      status: {
        status: 'ok',
        rowCount: parsedRows.length,
        lastFetched: new Date(now).toISOString(),
        categories: summarizeCategories(parsedRows),
        viewUrl: VIEW_URL,
        csvUrl,
        errorMessage: null,
      },
    };
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : String(err);
    state.lastError = message;

    // We do NOT use hallucinated or mock data in production
    return {
      rows: [],
      status: {
        status: 'error',
        rowCount: 0,
        lastFetched: state.timestamp ? new Date(state.timestamp).toISOString() : null,
        categories: [],
        viewUrl: VIEW_URL,
        csvUrl,
        errorMessage: message,
      },
    };
  }
}

/**
 * Returns the current status of the knowledge base
 */
export function getCurrentKnowledgeStatus(): KnowledgeStatus {
  const csvUrl = getCsvUrl();
  if (state.rows && state.rows.length > 0) {
    return {
      status: 'ok',
      rowCount: state.rows.length,
      lastFetched: new Date(state.timestamp).toISOString(),
      categories: summarizeCategories(state.rows),
      viewUrl: VIEW_URL,
      csvUrl,
      errorMessage: null,
    };
  }

  return {
    status: 'error',
    rowCount: 0,
    lastFetched: state.timestamp ? new Date(state.timestamp).toISOString() : null,
    categories: [],
    viewUrl: VIEW_URL,
    csvUrl,
    errorMessage: state.lastError || 'База знаний еще не загружена или недоступна',
  };
}
