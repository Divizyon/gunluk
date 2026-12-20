import assert from 'node:assert/strict';
import { test } from 'node:test';

import { RECORD_KINDS } from './record-kind.ts';
import { KIND_DESCRIPTIONS, KIND_QUESTIONS } from './record-prompts.ts';

test('her türün kendi sorusu ve açıklaması var', () => {
  for (const kind of RECORD_KINDS) {
    assert.ok(KIND_QUESTIONS[kind].trim().length > 0, `${kind} sorusu boş`);
    assert.ok(KIND_DESCRIPTIONS[kind].trim().length > 0, `${kind} açıklaması boş`);
  }
});

test('türlerin soruları birbirinden farklı', () => {
  const questions = RECORD_KINDS.map((kind) => KIND_QUESTIONS[kind]);
  assert.equal(new Set(questions).size, RECORD_KINDS.length);
});

test('sorular PO revizesindeki metinlerdir', () => {
  assert.equal(KIND_QUESTIONS.interaction, 'Bugün kiminle ne paylaştın?');
  assert.equal(KIND_QUESTIONS.experience, 'Bugün ne denedin, ne öğrendin?');
  assert.equal(KIND_QUESTIONS.work_done, 'Bugün neyi ilerlettin?');
});
