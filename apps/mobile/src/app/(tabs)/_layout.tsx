import { Tabs } from 'expo-router';

import { RENK } from '../../giris/tema';

// Alt sekme çubuğu (12 · GNL-2.1-T4, AC1: Talepler, kayıt bölümünden ayrı bir sekmede).
// Yeni sekme ekleyen: (tabs) altına dosyayı koyup buraya bir Tabs.Screen yazar.
// Simge paketi kurulu olmadığı için sekmeler yalnız yazıyla görünür.
export default function SekmeDuzeni() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: RENK.baglanti,
        tabBarInactiveTintColor: RENK.ikincil,
        tabBarIconStyle: { display: 'none' },
        tabBarLabelStyle: { fontSize: 15, fontWeight: '600' },
        sceneStyle: { backgroundColor: RENK.zemin },
      }}
    >
      <Tabs.Screen name="index" options={{ title: 'Kayıtlar' }} />
      <Tabs.Screen name="talepler" options={{ title: 'Talepler' }} />
    </Tabs>
  );
}
