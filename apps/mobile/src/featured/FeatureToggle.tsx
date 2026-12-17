import { useCallback, useEffect, useState } from 'react';
import { Alert, StyleSheet } from 'react-native';

import { RENK } from '../giris/tema';
import GlassButton from '../ui/glass/GlassButton';
import Icon from '../ui/Icon';
import { showToast } from '../ui/toast';
import { featureOutcomeMessage } from './featured';
import { fetchIsFeatured, setFeatured } from './featured-api';

type Props = { entryId: string };

/**
 * 05 · GNL-9.2-T2 (AC1, AC3): kendi kaydının detayında "Öne çıkar / Öne çıkarmayı kaldır".
 * Yalnız sahibine, yayındaki kayıtta ve etkin hesapta gösterilir (route karar verir); asıl kural veritabanında.
 * Durum okunamazsa ya da tablo henüz yoksa seçenek gösterilmez.
 * Sınır aşılırsa (sprintte 5 öne çıkan) uyarı penceresi: "Bir sprintte en çok 5 kayıt öne çıkarabilirsin."
 */
export default function FeatureToggle({ entryId }: Props) {
  const [featured, setFeaturedState] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchIsFeatured(entryId)
      .then((value) => {
        if (!cancelled) setFeaturedState(value);
      })
      .catch((error: unknown) => {
        console.error('Öne çıkarma durumu okunamadı', error);
        if (!cancelled) setFeaturedState(null);
      });
    return () => {
      cancelled = true;
    };
  }, [entryId]);

  const toggle = useCallback(async () => {
    if (featured === null || busy) return;
    const next = !featured;
    setBusy(true);
    const outcome = await setFeatured(entryId, next);
    setBusy(false);
    const message = featureOutcomeMessage(outcome);
    if (message === null) {
      setFeaturedState(next);
      showToast(next ? 'Öne çıkarıldı' : 'Öne çıkarma kaldırıldı');
      return;
    }
    Alert.alert(next ? 'Öne çıkarılamadı' : 'Kaldırılamadı', message);
  }, [busy, entryId, featured]);

  if (featured === null) return null;
  return (
    <GlassButton
      testID="record-feature"
      variant="clear"
      height={48}
      busy={busy}
      label={featured ? 'Öne çıkarmayı kaldır' : 'Öne çıkar'}
      accessibilityLabel={featured ? 'Öne çıkarmayı kaldır' : 'Öne çıkar'}
      icon={<Icon name="star" color={RENK.gunlukVurgu} size={18} filled={featured} />}
      onPress={() => void toggle()}
      style={styles.button}
    />
  );
}

const styles = StyleSheet.create({
  button: { alignSelf: 'flex-start' },
});
