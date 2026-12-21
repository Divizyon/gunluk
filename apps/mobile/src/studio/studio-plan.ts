import AsyncStorage from '@react-native-async-storage/async-storage';

// Stüdyo · Sprint Odası planı (revizyon task 23, yerel prototip). Veritabanında oda ve rezervasyon tabloları yok
// (divizyon-veri'de açılacak: oda = ad, açılış-kapanış, dilim süresi; rezervasyon = oda, kişi, başlangıç, bitiş, amaç,
// durum). Bu dosyadaki oda ayarları ve başkalarının dolu dilimleri ÖRNEKTİR; gerçek değerler o tablolardan gelecek.
// Kişinin kendi rezervasyonları telefonda tutulur (task 24'teki form buraya yazar).

export type Room = { name: string; opensAt: string; closesAt: string; slotMinutes: number };

/** Örnek oda ayarı: gerçek saatler ve dilim süresi program ekibinden / oda tablosundan gelecek. */
export const SPRINT_ROOM: Room = { name: 'Sprint Odası', opensAt: '09:00', closesAt: '18:00', slotMinutes: 60 };

export type BookingStatus = 'pending' | 'approved' | 'rejected' | 'cancelled';

export type MyBooking = {
  id: string;
  /** İstanbul günü, YYYY-MM-DD. */
  day: string;
  /** "10:00" */
  start: string;
  end: string;
  purpose: string;
  status: BookingStatus;
  createdAt: string;
};

export type SlotState = 'free' | 'taken' | 'mine' | 'pending' | 'past';

export type Slot = { start: string; end: string; state: SlotState; booking: MyBooking | null };

const KEY = 'studio.bookings.v1';
const listeners = new Set<() => void>();

/** Kendi rezervasyonların değişince (istek gönderildi, onaylandı) plan ekran kapanmadan yenilenir. */
export function onBookingsChange(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export async function loadMyBookings(): Promise<MyBooking[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as MyBooking[];
  } catch (error) {
    console.error('Rezervasyonlar okunamadı', error);
    await AsyncStorage.removeItem(KEY);
    return [];
  }
}

export async function saveMyBookings(bookings: MyBooking[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(bookings));
  for (const listener of listeners) listener();
}

function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

function toTime(minutes: number): string {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

/** Örnek: başkalarının dolu dilimleri, güne göre hep aynı çıkan sözde rastgele seçim. */
function sampleTaken(day: string, index: number): boolean {
  // FNV-1a ve son karıştırma: yakın tarihler ve dilimler birbirine benzemesin.
  let hash = 2166136261;
  for (const char of `${day}#${index}`) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
  hash ^= hash >>> 13;
  hash = Math.imul(hash, 0x5bd1e995) >>> 0;
  hash ^= hash >>> 15;
  return (hash >>> 0) % 100 < 35;
}

/**
 * Günün dilimleri. `nowTime` yalnız bugün için verilir: bitmiş dilimler "past" olur.
 * Kendi rezervasyonun: onaylıysa "mine", bekliyorsa "pending"; reddedilen ve iptal edilen dilimi doldurmaz.
 */
export function buildDaySlots(room: Room, day: string, mine: MyBooking[], nowTime: string | null): Slot[] {
  const slots: Slot[] = [];
  const open = toMinutes(room.opensAt);
  const close = toMinutes(room.closesAt);
  for (let start = open, index = 0; start + room.slotMinutes <= close; start += room.slotMinutes, index += 1) {
    const startText = toTime(start);
    const endText = toTime(start + room.slotMinutes);
    const own = mine.find(
      (booking) =>
        booking.day === day &&
        (booking.status === 'approved' || booking.status === 'pending') &&
        toMinutes(booking.start) < start + room.slotMinutes &&
        toMinutes(booking.end) > start,
    );
    let state: SlotState;
    if (own) state = own.status === 'approved' ? 'mine' : 'pending';
    else if (nowTime !== null && toMinutes(endText) <= toMinutes(nowTime)) state = 'past';
    else state = sampleTaken(day, index) ? 'taken' : 'free';
    slots.push({ start: startText, end: endText, state, booking: own ?? null });
  }
  return slots;
}

/** Amaç alanının sınırı (task 24). */
export const PURPOSE_MAX_LENGTH = 120;

/**
 * Rezervasyon isteği (task 24): onay bekler. Aynı dilime başkası da istek gönderebilir; ikisi de bekler, çakışmayı
 * program ekibinin onayı çözer (task 25). Kişinin aynı dilime bekleyen ya da onaylı isteği varsa yenisi eklenmez.
 * Açık karar: en uzun süre, kaç gün önceden alınabileceği, haftalık sınır. Şimdilik tek dilim.
 */
export async function requestBooking(input: { day: string; start: string; end: string; purpose: string }): Promise<MyBooking> {
  const all = await loadMyBookings();
  const clash = all.find(
    (booking) =>
      booking.day === input.day &&
      booking.start === input.start &&
      (booking.status === 'pending' || booking.status === 'approved'),
  );
  if (clash) return clash;
  const createdAt = new Date().toISOString();
  const booking: MyBooking = { ...input, id: `${createdAt}-${all.length}`, status: 'pending', createdAt };
  await saveMyBookings([booking, ...all]);
  return booking;
}

/** Kişi kendi isteğini (bekleyen ya da onaylı) iptal eder; dilim yeniden boşalır. */
export async function cancelBooking(id: string): Promise<void> {
  const all = await loadMyBookings();
  await saveMyBookings(all.map((booking) => (booking.id === id ? { ...booking, status: 'cancelled' } : booking)));
}
