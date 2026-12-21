import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { RENK } from '../giris/tema';
import { FONT } from '../theme/fonts';
import Text from '../ui/AppText';
import GlassView from '../ui/glass/GlassView';
import type { MonthActivity } from './streak-query';

const MONTHS = ['Oca', 'Şub', 'Mar', 'Nis', 'May', 'Haz', 'Tem', 'Ağu', 'Eyl', 'Eki', 'Kas', 'Ara'];
const MONTH_NAMES = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];
// Her ay 5 sütun × 7 satır nokta (31 güne yeter). Gün 1 sol alttan başlar, satır satır yukarı dolar.
const COLS = 5;
const ROWS = 7;
const STEP = 8;
const DOT_R = 3;
const GRID_W = COLS * STEP;
const GRID_H = ROWS * STEP;

const DOT_EMPTY = 'rgba(33,33,33,0.13)';
const DOT_FUTURE = 'rgba(33,33,33,0.05)';

function monthIndex(month: string): number {
  return Number(month.slice(5, 7)) - 1;
}

/**
 * Profil'de "Katılım": son 6 ay (yerel tasarım; referans: noktalı sütunlar). Her ay bir nokta ızgarası, her nokta ayın bir
 * günü: kayıt bırakılan gün turuncu boyanır, bırakılmayan gri kalır, bu ayın gelecek günleri çok soluk.
 * Renkler squad'ın: bu ayın sütunu açık zeminli. Sayı yazılmaz (ekranda sayı tekrarını azaltmak için); gün
 * sayıları ekran okuyucuda okunur. Ekran okuyucu her ayı "Kasım, 3 gün" diye okur.
 */
export default function MonthlyActivityChart({
  months,
  color,
  soft,
}: {
  months: MonthActivity[] | null;
  /** Squad rengi: boyalı günler, bu ayın etiketi. */
  color: string;
  /** Squad'ın açık rengi: bu ayın zemini. */
  soft: string;
}) {
  const list = months ?? [];
  const total = list.reduce((sum, m) => sum + m.days, 0);

  return (
    <GlassView variant="flat" radius={28} style={styles.card}>
      <View style={styles.head}>
        <View style={styles.headText}>
          <Text style={styles.title}>Katılım</Text>
          <Text style={styles.caption}>Kayıt bıraktığın her gün bir nokta</Text>
        </View>
        {/* Gösterge: sayı yerine noktaların anlamı (ekranda tekrar eden sayıları azaltmak için). */}
        <View style={styles.legend} accessible accessibilityLabel={`Son ${list.length} ayda toplam ${total} gün`}>
          <View style={[styles.legendDot, { backgroundColor: color }]} />
          <Text style={styles.legendText}>Kayıt</Text>
          <View style={[styles.legendDot, styles.legendEmpty]} />
          <Text style={styles.legendText}>Boş</Text>
        </View>
      </View>

      <View style={styles.chart}>
        {list.map((item) => {
          const current = item.today != null;
          const recorded = new Set(item.recorded);
          return (
            <View
              key={item.month}
              style={styles.column}
              accessible
              accessibilityLabel={`${MONTH_NAMES[monthIndex(item.month)]}${current ? ', bu ay' : ''}, ${item.days} gün`}
            >
              <View style={[styles.grid, current && { backgroundColor: soft }]}>
                <Svg width={GRID_W} height={GRID_H}>
                  {Array.from({ length: item.length }, (_, i) => {
                    const day = i + 1;
                    const col = i % COLS;
                    const row = ROWS - 1 - Math.floor(i / COLS);
                    const fill = recorded.has(day)
                      ? color
                      : item.today != null && day > item.today
                        ? DOT_FUTURE
                        : DOT_EMPTY;
                    return <Circle key={day} cx={col * STEP + STEP / 2} cy={row * STEP + STEP / 2} r={DOT_R} fill={fill} />;
                  })}
                </Svg>
              </View>
              <Text style={[styles.label, current && styles.labelCurrent]} numberOfLines={1}>
                {MONTHS[monthIndex(item.month)]}
              </Text>
            </View>
          );
        })}
      </View>
    </GlassView>
  );
}

const styles = StyleSheet.create({
  card: { padding: 18, gap: 14 },
  head: { flexDirection: 'row', alignItems: 'flex-start', gap: 12 },
  headText: { flex: 1, gap: 2 },
  title: { fontFamily: FONT.bold, fontSize: 17, lineHeight: 22, color: RENK.metin },
  caption: { fontFamily: FONT.regular, fontSize: 13, lineHeight: 18, color: RENK.ikincil },
  legend: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 3 },
  legendDot: { width: 7, height: 7, borderRadius: 4 },
  legendEmpty: { backgroundColor: 'rgba(33,33,33,0.13)', marginLeft: 6 },
  legendText: { fontFamily: FONT.medium, fontSize: 11, color: RENK.ikincil },
  chart: { flexDirection: 'row', justifyContent: 'space-between' },
  column: { alignItems: 'center', gap: 6 },
  grid: { padding: 5, borderRadius: 12 },
  label: { fontFamily: FONT.medium, fontSize: 11, lineHeight: 14, color: RENK.ikincil },
  labelCurrent: { fontFamily: FONT.semibold, color: RENK.metin },
});
