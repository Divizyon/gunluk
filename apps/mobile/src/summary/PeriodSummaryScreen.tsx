import { router } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, View } from 'react-native';

import { squadIdentity } from '../feed/squad-identity';
import { RENK } from '../giris/tema';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import RecordCard from '../records/RecordCard';
import { kindLabel } from '../records/record-labels';
import { kindGroupOf, PICKABLE_KINDS, type PickableKind, type RecordSummary } from '../records/record-types';
import { useRecordImages } from '../records/use-record-images';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import { fetchProfile } from '../profile/profile-query';
import GlassButton from '../ui/glass/GlassButton';
import GlassView from '../ui/glass/GlassView';
import Icon from '../ui/Icon';
import StackScene from '../ui/StackScene';
import StatusMessage from '../ui/StatusMessage';
import { ALL_PERIOD_KEY, buildPeriods } from './period-options';
import { fetchPeriodSummary, fetchStartedSprints, todayIstanbul } from './period-summary-query';

// Kişinin squad'ı okunamazsa uygulamanın turuncusu (Profil ile aynı).
const FALLBACK_SQUAD = { color: RENK.turuncuKoyu, soft: RENK.yumusak };

/**
 * 03 · GNL-9.1-T2 · KAZANIM ÖZETİ (tasarım: GNL-9/10-T0, Şamil). Profil'den açılır.
 * Üstte dönem seçici (varsayılan bu sprint; geçmiş sprintler ve programın tamamı), altında dönem adı, kayıt sayısı ve
 * "Program günlerinin X / Y'sinde kayıt bıraktın"; sonra tür grupları (başlıkta sayı) ve kayıt kartları.
 * Karta dokununca kayıt detayı açılır. Dönemde kayıt yoksa bilgi mesajı ve sağ üstte "Günlük" düğmesi.
 * Yerel tasarım: dönem seçimi çiplerle; sayılar Profil'de olduğu için burada tekrar edilmez. Rozet yok: revizyon "puan, rozet ya da sıralama
 * gerekmiyor" diyor; özet tür gruplarından ve kayıt kartlarından oluşur.
 * "Öne çıkanlar" bölümü 05 · GNL-9.2-T2'de, "Paylaş" düğmesi 06 · GNL-9.3-T1'de eklenecek.
 */
export default function PeriodSummaryScreen() {
  const [today] = useState(todayIstanbul);
  const sprints = useAsyncData(useCallback(() => fetchStartedSprints(today), [today]));
  const periods = useMemo(() => (sprints.data ? buildPeriods(sprints.data, today) : null), [sprints.data, today]);
  // Dönem seçimi kaldırıldı: özet her zaman programın tamamını gösterir; çipler tür filtresidir.
  const period = periods ? (periods.find((item) => item.key === ALL_PERIOD_KEY) ?? periods[0]) : null;
  const [kindFilter, setKindFilter] = useState<PickableKind | null>(null);
  const { data: profile } = useAsyncData(fetchProfile);
  const squad = squadIdentity(profile?.squadName ?? null) ?? FALLBACK_SQUAD;

  const load = useCallback(
    async () => (period ? { key: period.key, summary: await fetchPeriodSummary(period, today) } : null),
    [period, today],
  );
  const summary = useAsyncData(load);
  useReloadOnFocus(summary.reload);
  const current = summary.data && period && summary.data.key === period.key ? summary.data.summary : null;
  const empty = current !== null && current.entryCount === 0;

  const allRecords = useMemo(() => current?.groups.flatMap((group) => group.records) ?? [], [current]);
  // Seçili türün kayıtları, tarihe göre (en yeni üstte; aynı günde önce yazılan altta).
  const visibleRecords = useMemo(
    () =>
      allRecords
        .filter((record) => kindFilter === null || kindGroupOf(record.kind) === kindFilter)
        .sort((a, b) => b.recordDate.localeCompare(a.recordDate) || b.createdAt.localeCompare(a.createdAt)),
    [allRecords, kindFilter],
  );
  const images = useRecordImages(allRecords.map((record) => record.id));

  const openRecord = (record: RecordSummary) => {
    router.push({ pathname: '/my-records/[id]', params: { id: record.id } });
  };

  return (
    <StackScene>
      {/* Üst çubuk: kayıt detayı ve editörle aynı düzen; ortada başlık ve seçili dönemin tarihleri. */}
      <View style={styles.topBar}>
        <GlassButton
          testID="top-bar-back"
          variant="clear"
          height={44}
          accessibilityLabel="Geri"
          onPress={() => router.back()}
          icon={<Icon name="chevron-left" color={RENK.metin} size={20} />}
          style={styles.round}
        />
        <View style={styles.titleBlock} accessible accessibilityRole="header">
          <Text style={styles.title}>Kazanım özeti</Text>
          {period ? (
            <Text style={styles.subtitle} numberOfLines={1}>
              {period.title}
            </Text>
          ) : null}
        </View>
        {empty ? (
          <GlassButton
            testID="summary-open-gunluk"
            height={44}
            accessibilityLabel="Günlük'e git"
            icon={<Icon name="journal" color={RENK.turuncuUstu} size={20} />}
            onPress={() => router.navigate('/')}
            style={styles.round}
          />
        ) : (
          <View style={styles.round} />
        )}
      </View>

      {sprints.data === null && sprints.failed ? (
        <StatusMessage
          testID="summary-error"
          title="Kazanım özetin yüklenemedi"
          body="Bağlantını kontrol edip tekrar dene."
          actionLabel="Tekrar dene"
          onAction={sprints.reload}
        />
      ) : period === null || periods === null ? (
        <ActivityIndicator color={RENK.metin} accessibilityLabel="Kazanım özeti yükleniyor" style={styles.loading} />
      ) : (
        <ScrollView
          contentContainerStyle={styles.content}
          refreshControl={
            <RefreshControl refreshing={summary.refreshing} onRefresh={summary.refresh} tintColor={RENK.metin} colors={[RENK.metin]} />
          }
        >
          {/* Tür filtresi: kayıt editöründeki tür çipleriyle aynı dil; tek dokunuşla seçilir. */}
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            style={styles.chipScroll}
            contentContainerStyle={styles.chipRow}
            accessibilityRole="radiogroup"
            accessibilityLabel="Kayıt türü"
            testID="summary-kind-filter"
          >
            {[null, ...PICKABLE_KINDS].map((kind) => {
              const active = kind === kindFilter;
              const label = kind === null ? 'Tümü' : kindLabel(kind);
              return (
                <Pressable
                  key={kind ?? 'all'}
                  testID={`summary-kind-${kind ?? 'all'}`}
                  onPress={() => {
                    setKindFilter(kind);
                  }}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: active }}
                  accessibilityLabel={label}
                  style={[styles.chip, active && { backgroundColor: squad.soft, borderColor: squad.color }]}
                >
                  <Text style={[styles.chipText, active && { color: RENK.metin, fontFamily: FONT.bold }]}>{label}</Text>
                </Pressable>
              );
            })}
          </ScrollView>

          {current === null && !summary.loading && summary.failed ? (
            <StatusMessage
              testID="summary-error"
              title="Kazanım özetin yüklenemedi"
              body="Bağlantını kontrol edip tekrar dene."
              actionLabel="Tekrar dene"
              onAction={summary.reload}
            />
          ) : current === null ? (
            <ActivityIndicator color={RENK.metin} accessibilityLabel="Kazanım özeti yükleniyor" style={styles.loading} />
          ) : empty ? (
            <GlassView variant="flat" radius={28} style={styles.emptyCard}>
              <View style={[styles.emptyIcon, { backgroundColor: squad.soft }]}>
                <Icon name="journal" color={squad.color} size={24} />
              </View>
              <Text style={styles.emptyTitle}>{period.emptyTitle}</Text>
              <Text style={styles.emptyBody}>Kayıt bıraktıkça burada türlere göre ve öne çıkardıklarınla görünecek.</Text>
            </GlassView>
          ) : (
            <>
              {/* Kayıtlar tarih sırasıyla; karta dokununca kayıt açılır. */}
              {visibleRecords.length === 0 ? (
                <Text style={styles.filterEmpty}>Bu türde henüz kaydın yok.</Text>
              ) : (
                <View style={styles.section} testID="summary-records">
                  {visibleRecords.map((record) => (
                    <RecordCard key={record.id} record={record} images={images.get(record.id)} onPress={openRecord} showDate />
                  ))}
                </View>
              )}
            </>
          )}
        </ScrollView>
      )}
    </StackScene>
  );
}

const styles = StyleSheet.create({
  topBar: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingTop: 8, paddingBottom: 8 },
  round: { width: 44 },
  titleBlock: { flex: 1, alignItems: 'center' },
  title: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  subtitle: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  content: { paddingHorizontal: 16, paddingTop: 4, paddingBottom: 40, gap: 16 },
  loading: { marginTop: 32 },
  chipScroll: { marginHorizontal: -16, flexGrow: 0 },
  chipRow: { paddingHorizontal: 16, gap: 8 },
  chip: {
    height: 36,
    paddingHorizontal: 15,
    borderRadius: 18,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(33,33,33,0.08)',
    backgroundColor: 'rgba(255,255,255,0.7)',
  },
  chipText: { fontFamily: FONT.semibold, fontSize: 14, lineHeight: 18, color: RENK.ikincil },
  section: { gap: 12, marginTop: 4 },
  filterEmpty: { fontFamily: FONT.medium, fontSize: 14, lineHeight: 20, color: RENK.ikincil, textAlign: 'center', marginTop: 16 },
  pressed: { opacity: 0.6 },
  emptyCard: { padding: 22, gap: 10, alignItems: 'center' },
  emptyIcon: { width: 52, height: 52, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin, textAlign: 'center' },
  emptyBody: { fontFamily: FONT.regular, fontSize: 14, lineHeight: 21, color: RENK.ikincil, textAlign: 'center' },
});
