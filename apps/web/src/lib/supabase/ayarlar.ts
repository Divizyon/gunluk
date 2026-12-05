// Supabase bağlantı ayarları. Yalnızca publishable key kullanılır; secret key buraya girmez.
// Proxy ve sunucu istemcisi aynı değerleri buradan okur.

export function supabaseAyarlari(): { url: string; publishableKey: string } {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !publishableKey) {
    throw new Error(
      "NEXT_PUBLIC_SUPABASE_URL ve NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY tanımlı değil (apps/web/.env.local).",
    );
  }

  return { url, publishableKey };
}
