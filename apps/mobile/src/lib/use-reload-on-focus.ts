import { useFocusEffect } from 'expo-router';
import { useCallback, useRef } from 'react';

/**
 * Sekmeler arasında dönülünce listeyi tazeler (örn. kayıt oluşturup Akış'a dönünce yeni kayıt görünsün).
 * Ekran ilk açıldığında zaten yüklendiği için ilk odaklanmada çalışmaz.
 */
export function useReloadOnFocus(reload: () => void) {
  const firstFocus = useRef(true);
  useFocusEffect(
    useCallback(() => {
      if (firstFocus.current) {
        firstFocus.current = false;
        return;
      }
      reload();
    }, [reload]),
  );
}
