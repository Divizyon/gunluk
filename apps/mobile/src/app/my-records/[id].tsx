import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { izinVarMi } from '../../oturum/izin';
import { useMembership } from '../../oturum/membership';
import { useOturum } from '../../oturum/OturumSaglayici';
import RecordDetailScreen from '../../records/RecordDetailScreen';
import type { RecordDetail } from '../../records/record-types';
import { RENK } from '../../giris/tema';
import Icon from '../../ui/Icon';
import Text from '../../ui/AppText';
import GlassView from '../../ui/glass/GlassView';
import { istanbulDateOf, istanbulTimeOf } from '../../lib/istanbul-time';
import { FONT } from '../../theme/fonts';
import StackScene from '../../ui/StackScene';

// 21 · GNL-1.10-T3 · Kayıt detayı.
// 31 · GNL-1.12-T2 (AC1): "Düzenle" yalnız kaydın sahibine ve gunluk/entries/update izni olana görünür.
// 04 · GNL-4.2-T1: pasif kişide Günlüğüm salt okunur; "Düzenle" görünmez (Selçuk, 11 Aralık).
// Bu yalnız ekran içindir; asıl kural veritabanında (update_entry, entries güncelleme politikası).
export default function RecordDetailRoute() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { kullanici } = useOturum();
  const userId = kullanici?.id ?? null;
  const membership = useMembership();
  const [canEdit, setCanEdit] = useState(false);
  // Üst çubuğun ortasında kaydın tarihi (kayıt ekleme ekranındaki gibi); kayıt okununca dolar.
  const [createdAt, setCreatedAt] = useState<string | null>(null);

  const handleLoaded = useCallback(
    (record: RecordDetail) => {
      setCreatedAt(record.createdAt);
      if (record.ownerId !== userId) {
        setCanEdit(false);
        return;
      }
      izinVarMi('entries', 'update').then(setCanEdit, (error: unknown) => {
        // İzin okunamazsa düğme gizli kalır (güvenli taraf); hata yutulmaz, kaydedilir.
        console.error('Kayıt düzenleme izni okunamadı', error);
        setCanEdit(false);
      });
    },
    [userId],
  );

  if (!id) {
    return <Redirect href="/" />;
  }

  return (
    <StackScene>
      {/* Üst çubuk (yerel tasarım; kayıt ekleme ekranıyla aynı düzen): solda geri, ortada tarih, sağda Düzenle. */}
      <View style={styles.bar}>
        <Pressable
          testID="record-back"
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Geri"
          style={({ pressed }) => pressed && styles.pressed}
        >
          <GlassView variant="clear" radius={22} style={styles.round}>
            <Icon name="chevron-left" color={RENK.metin} size={20} />
          </GlassView>
        </Pressable>
        <View style={styles.when} accessible accessibilityLabel={createdAt ? whenLabel(createdAt) : 'Kayıt'}>
          {createdAt ? (
            <>
              <Text style={styles.whenDay}>
                {dayLabel(createdAt)} <Text style={styles.whenWeekday}>{weekdayLabel(createdAt)}</Text>
              </Text>
              <Text style={styles.whenTime}>{istanbulTimeOf(createdAt)}</Text>
            </>
          ) : (
            <Text style={styles.whenDay}>Kayıt</Text>
          )}
        </View>
        {canEdit && membership === 'active' ? (
          <Pressable
            testID="record-edit"
            onPress={() => router.push({ pathname: '/my-records/edit/[id]', params: { id } })}
            accessibilityRole="button"
            accessibilityLabel="Düzenle"
            style={({ pressed }) => pressed && styles.pressed}
          >
            <GlassView variant="clear" radius={22} style={styles.round}>
              <Icon name="pencil" color={RENK.metin} size={18} />
            </GlassView>
          </Pressable>
        ) : (
          <View style={styles.round} />
        )}
      </View>
      <RecordDetailScreen key={id} recordId={id} onLoaded={handleLoaded} />
    </StackScene>
  );
}

const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
const WEEKDAYS = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

function dayLabel(timestamp: string): string {
  const [, m, d] = istanbulDateOf(timestamp).split('-').map(Number);
  return `${d} ${MONTHS[m - 1]}`;
}

function weekdayLabel(timestamp: string): string {
  const [y, m, d] = istanbulDateOf(timestamp).split('-').map(Number);
  return WEEKDAYS[new Date(Date.UTC(y, m - 1, d)).getUTCDay()];
}

function whenLabel(timestamp: string): string {
  return `${dayLabel(timestamp)} ${weekdayLabel(timestamp)}, saat ${istanbulTimeOf(timestamp)}`;
}

const styles = StyleSheet.create({
  bar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 16, paddingTop: 4, paddingBottom: 6 },
  round: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.7 },
  when: { alignItems: 'center' },
  whenDay: { fontFamily: FONT.bold, fontSize: 16, lineHeight: 21, color: RENK.metin },
  whenWeekday: { fontFamily: FONT.medium, color: RENK.ikincil },
  whenTime: { fontFamily: FONT.medium, fontSize: 12, lineHeight: 16, color: RENK.ikincil },
});
