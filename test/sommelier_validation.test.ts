import test from 'node:test';
import assert from 'node:assert/strict';
import { validateAndSanitizeResponse, SOMMELIER_SYSTEM_PROMPT, buildKnowledgeBaseContext } from '../src/server/sommelier.js';
import type { KnowledgeRow } from '../src/shared/types.js';

const mockRows: KnowledgeRow[] = [
  {
    rowNumber: 2,
    category: 'Подбор кофе',
    question: 'Какой сорт выбрать для эспрессо и капучино?',
    answer: 'Бленд «Эспрессо Карамель».',
    tags: 'эспрессо, капучино',
  },
  {
    rowNumber: 6,
    category: 'Помол и заваривание',
    question: 'Какой помол выбрать для эспрессо?',
    answer: 'Для рожковой кофеварки нужен тонкий помол.',
    tags: 'помол, эспрессо',
  },
];

test('validateAndSanitizeResponse keeps valid sources and ignores hallucinated row numbers', () => {
  const rawModelResponse = {
    reply: 'Для эспрессо рекомендую тонкий помол.',
    sources: [
      { rowNumber: 6, question: 'Какой помол выбрать для эспрессо?', category: 'Помол и заваривание' },
      { rowNumber: 999, question: 'Несуществующая строка', category: 'Выдумка' },
    ],
    recommendation: null,
  };

  const result = validateAndSanitizeResponse(rawModelResponse, mockRows);
  assert.equal(result.sources.length, 1);
  assert.equal(result.sources[0].rowNumber, 6);
  assert.equal(result.sources[0].category, 'Помол и заваривание');
  assert.equal(result.recommendation, null);
});

test('validateAndSanitizeResponse validates and formats product recommendations', () => {
  const rawModelResponse = {
    reply: 'Рекомендую попробовать бленд «Эспрессо Карамель».',
    sources: [{ rowNumber: 2, question: '...', category: 'Подбор кофе' }],
    recommendation: {
      type: 'variety',
      title: 'Эспрессо Карамель',
      features: ['Плотное тело', 'Ноты темного шоколада', 'Низкая кислотность'],
      reason: 'Идеальный баланс для сочетания с молоком в капучино.',
      price: '890 ₽',
      weightOrInterval: '250 г',
    },
  };

  const result = validateAndSanitizeResponse(rawModelResponse, mockRows);
  assert.ok(result.recommendation);
  assert.equal(result.recommendation.type, 'variety');
  assert.equal(result.recommendation.title, 'Эспрессо Карамель');
  assert.equal(result.recommendation.features.length, 3);
  assert.match(result.recommendation.imageUrl || '', /coffee_beans/);
});

test('SOMMELIER_SYSTEM_PROMPT includes all 3 mandatory layers', () => {
  assert.match(SOMMELIER_SYSTEM_PROMPT, /1\. РОЛЬ/);
  assert.match(SOMMELIER_SYSTEM_PROMPT, /Кофейный сомелье/);
  assert.match(SOMMELIER_SYSTEM_PROMPT, /2\. ГРАНИЦЫ/);
  assert.match(SOMMELIER_SYSTEM_PROMPT, /Не оказывайте медицинских рекомендаций о кофеине/);
  assert.match(SOMMELIER_SYSTEM_PROMPT, /3\. СТИЛЬ/);
  assert.match(SOMMELIER_SYSTEM_PROMPT, /Всегда русский язык и обращение на «Вы»/);
});

test('buildKnowledgeBaseContext formats rows with row numbers and categories', () => {
  const context = buildKnowledgeBaseContext(mockRows);
  assert.match(context, /\[Строка 2\] Категория: Подбор кофе/);
  assert.match(context, /\[Строка 6\] Категория: Помол и заваривание/);
});
