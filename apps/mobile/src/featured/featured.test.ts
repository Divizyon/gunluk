// Öne çıkarma kurallarının birim testi (05 · GNL-9.2-T2). Cihaz ve veritabanı gerekmez.
// Çalıştırma (repo kökünden): npm run test:unit --workspace @gunluk/mobile
import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  countFeaturedInRange,
  FEATURED_LIMIT_MESSAGE,
  featureOutcomeMessage,
  featureOutcomeOf,
  splitFeatured,
} from './featured.ts';

const r = (id: string) => ({ id });
const GROUPS = [
  { kind: 'work_done', count: 3, records: [r('a'), r('b'), r('c')] },
  { kind: 'learning', count: 1, records: [r('d')] },
  { kind: 'interaction', count: 2, records: [r('e'), r('f')] },
];

test('öne çıkanlar üstte toplanır, gruplarda tekrar edilmez ve sayıdan düşülür', () => {
  const { featured, groups } = splitFeatured(GROUPS, new Set(['b', 'd', 'f']));
  assert.deepEqual(featured.map((x) => x.id), ['b', 'd', 'f']);
  assert.deepEqual(
    groups.map((g) => [g.kind, g.count, g.records.map((x) => x.id)]),
    [
      ['work_done', 2, ['a', 'c']],
      ['interaction', 1, ['e']],
    ],
  );
});

test('kaldırılan kayıt normal grubuna döner', () => {
  const { featured, groups } = splitFeatured(GROUPS, new Set());
  assert.deepEqual(featured, []);
  assert.deepEqual(groups, GROUPS);
});

test('başka dönemdeki öne çıkan kayıt bu dönemde görünmez', () => {
  const { featured, groups } = splitFeatured(GROUPS, new Set(['zz']));
  assert.deepEqual(featured, []);
  assert.equal(groups.length, 3);
});

test('karar "gruplarda da göster" olursa gruplar değişmez', () => {
  const { featured, groups } = splitFeatured(GROUPS, new Set(['b']), true);
  assert.deepEqual(featured.map((x) => x.id), ['b']);
  assert.deepEqual(groups, GROUPS);
});

test('hata kodları: sınır, zaten öne çıkmış, yetki, tablo yok, diğer', () => {
  assert.equal(featureOutcomeOf(null), 'done');
  assert.equal(featureOutcomeOf({ code: '23514' }), 'limit');
  assert.equal(featureOutcomeOf({ code: '23505' }), 'done');
  assert.equal(featureOutcomeOf({ code: '42501' }), 'denied');
  assert.equal(featureOutcomeOf({ code: 'PGRST205' }), 'unavailable');
  assert.equal(featureOutcomeOf({ code: '08006' }), 'failed');
  assert.equal(featureOutcomeMessage('limit'), FEATURED_LIMIT_MESSAGE);
  assert.equal(FEATURED_LIMIT_MESSAGE, 'Bir sprintte en çok 5 kayıt öne çıkarabilirsin.');
  assert.equal(featureOutcomeMessage('done'), null);
});

test('Profil kartı: dönemdeki yayında olan öne çıkanlar sayılır', () => {
  const rows = [
    { entryId: '1', entryDate: '2026-12-07', removed: false },
    { entryId: '2', entryDate: '2026-12-18', removed: false },
    { entryId: '3', entryDate: '2026-12-10', removed: true },
    { entryId: '4', entryDate: '2026-12-04', removed: false },
    { entryId: '5', entryDate: null, removed: false },
  ];
  assert.equal(countFeaturedInRange(rows, '2026-12-07', '2026-12-18'), 2);
  assert.equal(countFeaturedInRange(rows, null, null), 3);
});
