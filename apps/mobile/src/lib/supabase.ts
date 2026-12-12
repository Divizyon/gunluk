// Mobilin tek Supabase istemcisi. Ekranlar istemciyi yeniden oluşturmaz, buradan import eder.
// İstemcide yalnızca publishable key bulunur (AGENTS.md); değerler .env.local'dan gelir.
// Not: ortak paketteki istemci (T35) web için de kullanılacak; mobilde oturumun AsyncStorage'da
// saklanması gerektiği için bu dosya mobile özel kalır.

import AsyncStorage from '@react-native-async-storage/async-storage';
import { createClient } from '@supabase/supabase-js';
import { AppState } from 'react-native';

const url = process.env.EXPO_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!url || !publishableKey) {
  throw new Error(
    'EXPO_PUBLIC_SUPABASE_URL ve EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY tanımlı değil. ' +
      'apps/mobile/.env.example dosyasını .env.local olarak kopyalayıp değerleri TL’den al.',
  );
}

// Storage'a ilerleme göstererek yükleme supabase-js dışından yapılır (GNL-1.5-T4); adres ve anahtar buradan alınır.
export const SUPABASE_URL = url;
export const SUPABASE_PUBLISHABLE_KEY = publishableKey;

export const supabase = createClient(url, publishableKey, {
  auth: {
    storage: AsyncStorage,
    persistSession: true,
    autoRefreshToken: true,
    // Giriş e-posta koduyla yapılır; uygulamaya bağlantıyla dönülmez.
    detectSessionInUrl: false,
  },
});

// Oturum süresi yalnızca uygulama ön plandayken yenilenir (React Native'de supabase-js önerisi).
AppState.addEventListener('change', (durum) => {
  if (durum === 'active') {
    void supabase.auth.startAutoRefresh();
  } else {
    void supabase.auth.stopAutoRefresh();
  }
});
