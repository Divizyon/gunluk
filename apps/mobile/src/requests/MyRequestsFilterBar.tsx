import { useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';

import { RENK } from '../giris/tema';
import { useReducedMotion } from '../lib/use-reduced-motion';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassMenu, { type GlassMenuOption } from '../ui/glass/GlassMenu';
import GlassSearchBar from '../ui/glass/GlassSearchBar';
import GlassView from '../ui/glass/GlassView';
import { usePressScale } from '../ui/glass/use-press-scale';
import Icon, { type IconName } from '../ui/Icon';
import type { MyRequestsFilterOptions, MyRequestsFilters } from './my-requests-filters';
import { requestTypeColors } from './request-badge-colors';
import { REQUEST_GROUPS, type RequestGroup } from './request-groups';

type Props = {
  options: MyRequestsFilterOptions | null;
  value: MyRequestsFilters;
  onChange: (filters: MyRequestsFilters) => void;
  query: string;
  onQueryChange: (query: string) => void;
  group: RequestGroup;
  onGroupChange: (group: RequestGroup) => void;
  counts: Record<RequestGroup, number>;
};

const ALL = 'all';

/**
 * Talepler üst alanı (yerel tasarım çalışması): başlık ve sağda üç yuvarlak cam düğme (ara, yalnız benimkiler, tür).
 * Altında durum sekmeleri: Tümü · Açık · Süreçte · Çözüldü, her birinin yanında sayısı. Seçili sekme beyaz kayan
 * bir zeminle işaretlenir (iOS bölümlü kontrol gibi).
 */
export default function MyRequestsFilterBar({ options, value, onChange, query, onQueryChange, group, onGroupChange, counts }: Props) {
  const [searchOpen, setSearchOpen] = useState(query !== '');
  const [searchAnim] = useState(() => new Animated.Value(query !== '' ? 1 : 0));
  // Hareketi azalt açıksa arama kutusu yaylanmadan, anında açılıp kapanır (revizyon 30).
  const reducedMotion = useReducedMotion();
  const typeOptions: GlassMenuOption<string>[] = [
    { value: ALL, label: 'Tüm türler', icon: <Icon name="filter" color={RENK.pasifIkon} size={16} bold />, iconBackground: RENK.bgMuted },
    ...(options?.types ?? []).map((type) => {
      const colors = requestTypeColors(type.label);
      return {
        value: type.value,
        label: type.label,
        icon: <Icon name="requests" color={colors.color} size={16} bold />,
        iconBackground: colors.background,
      };
    }),
  ];
  const typeLabel = typeOptions.find((option) => option.value === value.typeId)?.label ?? null;
  const mine = value.owner === 'mine';

  const toggleSearch = () => {
    if (searchOpen) {
      onQueryChange('');
      if (reducedMotion) {
        searchAnim.setValue(0);
        setSearchOpen(false);
      } else {
        Animated.timing(searchAnim, { toValue: 0, duration: 160, useNativeDriver: true }).start(() => setSearchOpen(false));
      }
    } else {
      setSearchOpen(true);
      if (reducedMotion) searchAnim.setValue(1);
      else Animated.spring(searchAnim, { toValue: 1, useNativeDriver: true, damping: 18, stiffness: 220 }).start();
    }
  };

  // Başlığın altındaki tek satır: süzgeç varsa onu söyler, yoksa açık talep sayısı.
  const caption = [mine ? 'Yalnız benimkiler' : null, typeLabel !== null && value.typeId !== null ? typeLabel : null]
    .filter(Boolean)
    .join(' · ');

  return (
    <View style={styles.bar}>
      <View style={styles.titleRow}>
        <View style={styles.titleText}>
          <Text style={styles.title} accessibilityRole="header" numberOfLines={1}>
            Talepler
          </Text>
          {caption ? (
            <Pressable
              onPress={() => onChange({ ...value, owner: 'all', typeId: null })}
              accessibilityRole="button"
              accessibilityLabel={`${caption} süzgecini kaldır`}
              style={styles.captionRow}
            >
              <Text style={styles.captionActive} numberOfLines={1}>
                {caption}
              </Text>
              <Icon name="close" color={RENK.baglanti} size={12} bold />
            </Pressable>
          ) : (
            <Text style={styles.caption}>{counts.open > 0 ? `${counts.open} talep yanıt bekliyor` : 'Bekleyen talep yok'}</Text>
          )}
        </View>
        <RoundButton
          testID="requests-search-toggle"
          label={searchOpen ? 'Aramayı kapat' : 'Taleplerde ara'}
          icon={searchOpen ? 'close' : 'search'}
          onPress={toggleSearch}
        />
        <RoundButton
          testID="requests-filter-owner"
          label={mine ? 'Bütün talepleri göster' : 'Yalnız benim taleplerim'}
          icon="profile"
          active={mine}
          onPress={() => onChange({ ...value, owner: mine ? 'all' : 'mine' })}
        />
        {options ? (
          <GlassMenu
            variant="round"
            testID="requests-filter-type"
            menuTestID="requests-filter-type-menu"
            accessibilityLabel="Tür filtresi"
            menuTitle="Tür"
            options={typeOptions}
            value={value.typeId ?? ALL}
            onChange={(next) => onChange({ ...value, typeId: next === ALL ? null : next })}
            active={value.typeId !== null}
            icon={<Icon name="filter" color={RENK.metin} size={20} />}
          />
        ) : null}
      </View>

      {searchOpen ? (
        <Animated.View
          style={{
            opacity: searchAnim,
            transformOrigin: 'right',
            transform: [{ scaleX: searchAnim.interpolate({ inputRange: [0, 1], outputRange: [0.12, 1] }) }],
          }}
        >
          <GlassSearchBar testID="requests-search" value={query} onChangeText={onQueryChange} placeholder="Başlık, açıklama ya da numara" autoFocus />
        </Animated.View>
      ) : null}

      <View style={styles.segment} accessibilityRole="tablist">
        {REQUEST_GROUPS.map((item) => {
          const selected = item.value === group;
          return (
            <Pressable
              key={item.value}
              testID={`requests-group-${item.value}`}
              onPress={() => onGroupChange(item.value)}
              accessibilityRole="tab"
              accessibilityState={{ selected }}
              accessibilityLabel={`${item.label}, ${counts[item.value]} talep`}
              style={[styles.segmentItem, selected && styles.segmentItemSelected]}
            >
              <Text style={[styles.segmentText, selected && styles.segmentTextSelected]} numberOfLines={1}>
                {item.label}
              </Text>
              <Text style={[styles.segmentCount, selected && styles.segmentCountSelected]}>{counts[item.value]}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

function RoundButton({
  testID,
  label,
  icon,
  active = false,
  onPress,
}: {
  testID: string;
  label: string;
  icon: IconName;
  active?: boolean;
  onPress: () => void;
}) {
  const { scale, pressIn, pressOut } = usePressScale();
  return (
    <Animated.View style={{ transform: [{ scale }] }}>
      <Pressable
        testID={testID}
        onPress={onPress}
        onPressIn={pressIn}
        onPressOut={pressOut}
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ selected: active }}
      >
        <GlassView variant={active ? 'orange' : 'clear'} radius={24} style={styles.round}>
          <Icon name={icon} color={active ? RENK.turuncuUstu : RENK.metin} size={20} />
        </GlassView>
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: { gap: 14 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  titleText: { flex: 1, minWidth: 0 },
  title: { fontFamily: FONT.bold, fontSize: 34, lineHeight: 40, letterSpacing: -0.6, color: RENK.metin },
  caption: { fontFamily: FONT.medium, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  captionRow: { flexDirection: 'row', alignItems: 'center', gap: 5, alignSelf: 'flex-start' },
  captionActive: { flexShrink: 1, fontFamily: FONT.semibold, fontSize: 13, lineHeight: 18, color: RENK.baglanti },
  round: { width: 48, height: 48, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 16, backgroundColor: 'rgba(237,239,244,0.9)', gap: 2 },
  segmentItem: {
    flex: 1,
    minHeight: 40,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
  },
  segmentItemSelected: {
    backgroundColor: RENK.yuzey,
    shadowColor: '#1E2228',
    shadowOpacity: 0.1,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  segmentText: { fontFamily: FONT.semibold, fontSize: 14, color: RENK.ikincil },
  segmentTextSelected: { fontFamily: FONT.bold, color: RENK.metin },
  segmentCount: { fontFamily: FONT.semibold, fontSize: 12, color: '#9AA0AC' },
  segmentCountSelected: { color: RENK.turuncuKoyu },
});
