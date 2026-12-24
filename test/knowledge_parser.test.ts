import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { parseKnowledgeCsv, summarizeCategories } from '../src/server/sheets.js';

test('parseKnowledgeCsv parses valid CSV with quotes and Cyrillic UTF-8', () => {
  const fixturePath = path.resolve(process.cwd(), 'test/fixtures/sample_knowledge.csv');
  const csvContent = fs.readFileSync(fixturePath, 'utf-8');

  const rows = parseKnowledgeCsv(csvContent);
  assert.equal(rows.length, 6);

  // Check row 1 (sheet line 2)
  const first = rows[0];
  assert.equal(first.rowNumber, 2);
  assert.equal(first.category, 'Подбор кофе');
  assert.equal(first.question, 'Какой сорт выбрать для эспрессо и капучино?');
  assert.match(first.answer, /Эспрессо Карамель/);
  assert.match(first.tags, /эспрессо/);

  // Check row 3 (sheet line 4)
  const grindRow = rows[2];
  assert.equal(grindRow.rowNumber, 4);
  assert.equal(grindRow.category, 'Помол и заваривание');
  assert.match(grindRow.answer, /тонкий помол/);
});

test('parseKnowledgeCsv rejects HTML response / closed Google Sheet', () => {
  const htmlDoc = '<!doctype html><html><body><div class="login">Sign in to your Google Account</div></body></html>';
  assert.throws(() => parseKnowledgeCsv(htmlDoc), /Получен HTML вместо CSV/);
});

test('parseKnowledgeCsv rejects empty or malformed headers', () => {
  assert.throws(() => parseKnowledgeCsv(''), /Пустой CSV-файл/);
  assert.throws(() => parseKnowledgeCsv('colA,colB\n1,2'), /Некорректные заголовки таблицы/);
});

test('summarizeCategories correctly counts items per category', () => {
  const sampleRows = [
    { rowNumber: 2, category: 'Подбор кофе', question: 'Q1', answer: 'A1', tags: '' },
    { rowNumber: 3, category: 'Подбор кофе', question: 'Q2', answer: 'A2', tags: '' },
    { rowNumber: 4, category: 'Хранение', question: 'Q3', answer: 'A3', tags: '' },
  ];

  const summary = summarizeCategories(sampleRows);
  assert.equal(summary.length, 2);

  const coffeeCat = summary.find(c => c.name === 'Подбор кофе');
  assert.equal(coffeeCat?.count, 2);

  const storageCat = summary.find(c => c.name === 'Хранение');
  assert.equal(storageCat?.count, 1);
});
