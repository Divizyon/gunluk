// İstatistiklerim dönem seçenekleri ve tür satırlarının birim testi (02 · GNL-10.1-T2). Cihaz ve veritabanı gerekmez.
// Çalıştırma (repo kökünden): npm run test:unit --workspace @gunluk/mobile
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildPeriods, formatDateRange } from '../summary/period-options.ts';
import { buildKindRows, weekRange, withWeekPeriod } from './stats-periods.ts';

const KINDS = ['work_done', 'experience', 'interaction', 'memory', 'learning'] as const;

const SPRINTS = [
  { id: 2, iterationId: 1, name: 'Sprint 2', startsOn: '2026-11-16', endsOn: '2026-12-04' },
  { id: 3, iterationId: 1, name: 'Sprint 3', startsOn: '2026-12-07', endsOn: '2026-12-18' },
];

function statsPeriods(today: string) {
  const { from, to } = weekRange(today);
  return withWeekPeriod(today, formatDateRange(from, to), buildPeriods(SPRINTS, today));
}

test('hafta Pazartesi–Pazar; Pazartesi ve Pazar günü de aynı haftayı verir', () => {
  assert.deepEqual(weekRange('2026-12-17'), { from: '2026-12-14', to: '2026-12-20' });
  assert.deepEqual(weekRange('2026-12-14'), { from: '2026-12-14', to: '2026-12-20' });
  assert.deepEqual(weekRange('2026-12-20'), { from: '2026-12-14', to: '2026-12-20' });
  assert.deepEqual(weekRange('2026-11-01'), { from: '2026-10-26', to: '2026-11-01' });
});

test('varsayılan bu hafta; ardından bu sprint, geçmiş sprintler ve programın tamamı', () => {
  const periods = statsPeriods('2026-12-17');
  assert.deepEqual(
    periods.map((p) => p.label),
    ['Bu hafta · 14–20 Aralık', 'Bu sprint', 'Sprint 2 · 16 Kasım–4 Aralık', 'Programın tamamı'],
  );
  assert.equal(periods[0].from, '2026-12-14');
  assert.equal(periods[0].to, '2026-12-20');
  assert.ok(periods.every((p) => p.emptyTitle === 'Bu dönemde henüz kaydın yok.'));
});

test('ay değişen hafta iki ayı yazar', () => {
  assert.equal(statsPeriods('2026-10-28')[0].label, 'Bu hafta · 26 Ekim–1 Kasım');
});

test('beş tür verilen sırayla, kaydı olmayan 0; oran yuvarlanır', () => {
  const rows = buildKindRows(KINDS, new Map([['work_done', 5], ['learning', 3], ['experience', 2], ['interaction', 2], ['memory', 2]]));
  assert.deepEqual(
    rows.map((r) => [r.kind, r.count, r.percent]),
    [['work_done', 5, 36], ['experience', 2, 14], ['interaction', 2, 14], ['memory', 2, 14], ['learning', 3, 21]],
  );
  assert.deepEqual(buildKindRows(KINDS, new Map([['work_done', 2], ['learning', 1]])).map((r) => r.percent), [67, 0, 0, 0, 33]);
});

test('hiç kayıt yoksa bütün oranlar 0', () => {
  assert.ok(buildKindRows(KINDS, new Map()).every((r) => r.count === 0 && r.percent === 0));
});
