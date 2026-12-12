import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { msUntilNextIstanbulDay, todayInIstanbul } from './record-date';

/**
 * İstanbul'daki bugünün tarihi. Form gece yarısından önce açılıp sonra kaydedilirse kayıt kaydedildiği günün
 * tarihini alır (PO, 6 Aralık); bu yüzden gösterilen tarih gece yarısı ve uygulama öne gelince kendini yeniler.
 */
export function useToday(): string {
  const [today, setToday] = useState(() => todayInIstanbul());

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(refresh, msUntilNextIstanbulDay() + 1000);
    };
    const refresh = () => {
      clearTimeout(timer);
      setToday(todayInIstanbul());
      schedule();
    };
    schedule();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => {
      clearTimeout(timer);
      subscription.remove();
    };
  }, []);

  return today;
}
