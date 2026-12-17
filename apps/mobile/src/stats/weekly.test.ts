// "Son 4 hafta" grafiğinin birim testi (04 · GNL-10.2-T2). Cihaz ve veritabanı gerekmez.
// Çalıştırma (repo kökünden): npm run test:unit --workspace @gunluk/mobile
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { compareLastWeeks, diffText, shortWeekLabel } from './weekly.ts';

const week = (weekStart: string, weekEnd: string, entryCount: number) => ({ weekStart, weekEnd, entryCount });

test('çubuk etiketi: aynı ayda "7–13 Ara", ay değişince iki ay', () => {
  assert.equal(shortWeekLabel('2026-12-07', '2026-12-13'), '7–13 Ara');
  assert.equal(shortWeekLabel('2026-11-30', '2026-12-06'), '30 Kas–6 Ara');
  assert.equal(shortWeekLabel('2026-10-26', '2026-11-01'), '26 Eki–1 Kas');
});

test('son hafta önceki haftayla karşılaştırılır: artış, azalış, aynı', () => {
  const weeks = [week('2026-11-16', '2026-11-22', 9), week('2026-11-23', '2026-11-29', 8), week('2026-11-30', '2026-12-06', 11)];
  assert.deepEqual(compareLastWeeks([...weeks, week('2026-12-07', '2026-12-13', 14)]), { kind: 'diff', diff: 3 });
  assert.deepEqual(compareLastWeeks(weeks.slice(0, 2)), { kind: 'diff', diff: -1 });
  assert.deepEqual(compareLastWeeks([weeks[0], week('2026-11-23', '2026-11-29', 9)]), { kind: 'diff', diff: 0 });
});

test('programın ilk haftası ya da hiç hafta yoksa karşılaştırma yok', () => {
  assert.deepEqual(compareLastWeeks([week('2026-10-26', '2026-11-01', 3)]), { kind: 'first' });
  assert.deepEqual(compareLastWeeks([]), { kind: 'first' });
});

test('fark metni işaretli', () => {
  assert.equal(diffText(3), '+3 kayıt');
  assert.equal(diffText(-2), '−2 kayıt');
  assert.equal(diffText(0), 'aynı');
});
