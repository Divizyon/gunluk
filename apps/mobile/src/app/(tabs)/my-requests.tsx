import { Redirect } from 'expo-router';

// Talepler artık Profil altında bir yığın ekranı (revizyon task 20): eski bağlantılar yeni sayfaya gider.
export default function OldRequestsTab() {
  return <Redirect href="/requests" />;
}
