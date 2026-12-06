import { useCallback, useState } from 'react';
import { FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { fetchFeed, FEED_LIMIT } from '../feed/feed-query';
import CikisOnayi from '../giris/CikisOnayi';
import { RENK } from '../giris/tema';
import { initialsOf } from '../lib/person-name';
import { useAsyncData } from '../lib/use-async-data';
import { useReloadOnFocus } from '../lib/use-reload-on-focus';
import { useOturum } from '../oturum/OturumSaglayici';
import Avatar from '../ui/Avatar';
import Icon from '../ui/Icon';
import SkeletonCard from '../ui/SkeletonCard';
import StatusMessage from '../ui/StatusMessage';
import MyEntryCard from './MyEntryCard';
import { fetchProfile } from './profile-query';

const fetchMine = () => fetchFeed('mine');

/**
 * PROFİL (tasarım: "Profil"): kişi bilgisi, çıkış ve Kayıtlarım. Kayıtlarım artık menüde ayrı sekme değil, Profil'in içindedir.
 * "Etkinlikten" segmenti ve tür süzgeci, etkinlik-kayıt bağı veritabanına gelince eklenecek.
 */
export default function ProfileScreen() {
  const { kullanici, cikisYap } = useOturum();
  const [signOutOpen, setSignOutOpen] = useState(false);

  const { data: info, refreshing: profileRefreshing, reload: reloadProfile, refresh: refreshProfile } = useAsyncData(fetchProfile);
  const {
    data: list,
    failed: entriesFailed,
    loading: entriesLoading,
    refreshing: entriesRefreshing,
    reload: reloadEntries,
    refresh: refreshEntries,
  } = useAsyncData(fetchMine);
  const reloadAll = useCallback(() => {
    reloadProfile();
    reloadEntries();
  }, [reloadProfile, reloadEntries]);
  useReloadOnFocus(reloadAll);
  const displayName = info?.fullName ?? kullanici?.email ?? '';
  const details = [
    info?.roleName ?? null,
    info?.squadName ? `${info.squadName}${info.mentorName ? ` · Mentor: ${info.mentorName}` : ''}` : null,
  ].filter((line): line is string => line !== null);

  const countLabel =
    list === null ? '' : `${list.length}${list.length >= FEED_LIMIT ? '+' : ''} kayıt`;

  const header = (
    <View style={styles.headerBlock}>
      <View style={styles.identity}>
        <Avatar initials={info ? initialsOf(info.name, info.surname) : '?'} size={64} own />
        <View style={styles.identityText}>
          <Text testID="profile-name" style={styles.name} numberOfLines={2}>
            {displayName}
          </Text>
          {details.map((line) => (
            <Text key={line} style={styles.detail} numberOfLines={1}>
              {line}
            </Text>
          ))}
        </View>
        <Pressable
          testID="sign-out-button"
          onPress={() => setSignOutOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Çıkış yap"
          style={({ pressed }) => [styles.signOut, pressed && styles.pressed]}
        >
          <Icon name="logout" color={RENK.hata} size={20} />
        </Pressable>
      </View>

      <View style={styles.sectionHeading}>
        <Text style={styles.sectionTitle} accessibilityRole="header">
          Kayıtlarım
        </Text>
        {countLabel ? <Text style={styles.sectionCount}>{countLabel}</Text> : null}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.screen} edges={['top']}>
      <FlatList
        testID="my-entries"
        data={list ?? []}
        keyExtractor={(entry) => entry.id}
        renderItem={({ item }) => <MyEntryCard entry={item} />}
        ItemSeparatorComponent={Separator}
        ListHeaderComponent={header}
        ListEmptyComponent={
          list === null && entriesFailed && !entriesLoading ? (
            <StatusMessage
              testID="my-entries-error"
              title="Kayıtların yüklenemedi"
              body="Bağlantını kontrol edip tekrar dene."
              actionLabel="Tekrar dene"
              onAction={reloadEntries}
            />
          ) : list === null ? (
            <View testID="my-entries-loading" style={styles.skeletons}>
              <SkeletonCard />
              <SkeletonCard />
            </View>
          ) : (
            <StatusMessage
              testID="my-entries-empty"
              title="Henüz kaydın yok"
              body="Alttaki + ile ilk kaydını oluşturabilirsin."
            />
          )
        }
        contentContainerStyle={styles.listContent}
        refreshControl={
          <RefreshControl
            refreshing={profileRefreshing || entriesRefreshing}
            onRefresh={() => {
              refreshProfile();
              refreshEntries();
            }}
            tintColor={RENK.metin}
            colors={[RENK.metin]}
          />
        }
      />

      <CikisOnayi
        gorunur={signOutOpen}
        onVazgec={() => setSignOutOpen(false)}
        onOnayla={() => {
          setSignOutOpen(false);
          void cikisYap();
        }}
      />
    </SafeAreaView>
  );
}

function Separator() {
  return <View style={styles.separator} />;
}

// Ölçüler tasarımdan: liste ekranı kenarı 16, avatar 64, ad 20/26, çıkış butonu 44 daire (tehlike rengi).
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: RENK.zemin },
  listContent: { paddingHorizontal: 16, paddingTop: 24, paddingBottom: 16 },
  headerBlock: { gap: 16, marginBottom: 16 },
  identity: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  identityText: { flex: 1, minWidth: 0, gap: 2 },
  name: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: RENK.metin },
  detail: { fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  signOut: {
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: RENK.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.7 },
  sectionHeading: { flexDirection: 'row', alignItems: 'baseline', gap: 16 },
  sectionTitle: { fontSize: 20, lineHeight: 26, fontWeight: '700', color: RENK.metin },
  sectionCount: { fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  separator: { height: 12 },
  skeletons: { gap: 12 },
});
