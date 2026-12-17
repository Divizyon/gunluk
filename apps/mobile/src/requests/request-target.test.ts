// Bildirimden açılacak talep hedefinin birim testi (GNL-7.3-T2). Cihaz ve veritabanı gerekmez.
// Çalıştırma (repo kökünden): npm run test:unit --workspace @gunluk/mobile
import assert from 'node:assert/strict';
import { test } from 'node:test';

import { isShowingChat, parseRequestTab, parseRequestTarget, requestTargetHref } from './request-target.ts';

test('geçerli payload talep ve sekme olarak okunur', () => {
  assert.deepEqual(parseRequestTarget({ requestId: 'r1', tab: 'chat' }), { requestId: 'r1', tab: 'chat' });
  assert.deepEqual(parseRequestTarget({ requestId: 'r1', tab: 'detail' }), { requestId: 'r1', tab: 'detail' });
});

test('sekme yoksa ya da bilinmiyorsa Detay kullanılır', () => {
  assert.deepEqual(parseRequestTarget({ requestId: 'r1' }), { requestId: 'r1', tab: 'detail' });
  // Gönderen tarafta iki alan da null olabilir (divizyon-veri: docs/gunluk/yanit-bildirimi.md).
  assert.deepEqual(parseRequestTarget({ requestId: 'r1', tab: null }), { requestId: 'r1', tab: 'detail' });
  assert.equal(parseRequestTab('baska'), 'detail');
  assert.equal(parseRequestTab(['chat']), 'detail');
  assert.equal(parseRequestTab(undefined), 'detail');
});

test('talep kimliği olmayan bildirimin hedefi yoktur', () => {
  for (const data of [undefined, null, 'r1', {}, { tab: 'chat' }, { requestId: '' }, { requestId: null, tab: 'chat' }, { requestId: null, tab: null }, { requestId: 5, tab: 'chat' }]) {
    assert.equal(parseRequestTarget(data), null);
  }
});

test('adres talep, sekme ve verildiyse kaydırma anahtarını taşır', () => {
  const target = { requestId: 'r1', tab: 'chat' } as const;
  assert.deepEqual(requestTargetHref(target), { pathname: '/requests/[id]', params: { id: 'r1', tab: 'chat' } });
  assert.deepEqual(requestTargetHref(target, 'n1'), {
    pathname: '/requests/[id]',
    params: { id: 'r1', tab: 'chat', scrollKey: 'n1' },
  });
});

test('bildirim yalnız aynı talebin Sohbet sekmesi açıkken gizlenir', () => {
  const chat = { requestId: 'r1', tab: 'chat' } as const;
  assert.equal(isShowingChat(chat, { requestId: 'r1', tab: 'chat' }), true);
  assert.equal(isShowingChat(chat, { requestId: 'r1', tab: 'detail' }), false);
  assert.equal(isShowingChat(chat, { requestId: 'r2', tab: 'chat' }), false);
  assert.equal(isShowingChat(chat, null), false);
  assert.equal(isShowingChat(null, { requestId: 'r1', tab: 'chat' }), false);
  // GNL-7.4: Detay'a götüren bildirim (üstlenme, çözüm) Sohbet açıkken de gösterilir.
  assert.equal(isShowingChat({ requestId: 'r1', tab: 'detail' }, { requestId: 'r1', tab: 'chat' }), false);
});
