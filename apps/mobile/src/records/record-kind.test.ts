import assert from 'node:assert/strict';
import { test } from 'node:test';

import { normalizeKind, storedKinds } from './record-kind.ts';

test('üç tür olduğu gibi kalır', () => {
  assert.equal(normalizeKind('interaction'), 'interaction');
  assert.equal(normalizeKind('experience'), 'experience');
  assert.equal(normalizeKind('work_done'), 'work_done');
});

test('eski Anı Etkileşim ve anı grubuna, eski Öğrenme Deneyim ve öğrenme grubuna girer', () => {
  assert.equal(normalizeKind('memory'), 'interaction');
  assert.equal(normalizeKind('learning'), 'experience');
});

test('tanınmayan tür null döner', () => {
  assert.equal(normalizeKind('baska'), null);
  assert.equal(normalizeKind(''), null);
});

test('süzgeç eski değerleri de kapsar', () => {
  assert.deepEqual(storedKinds('interaction'), ['interaction', 'memory']);
  assert.deepEqual(storedKinds('experience'), ['experience', 'learning']);
  assert.deepEqual(storedKinds('work_done'), ['work_done']);
});
