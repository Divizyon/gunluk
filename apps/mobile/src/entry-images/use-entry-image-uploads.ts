import { useCallback, useEffect, useRef, useState } from 'react';

import { checkImageFile, type ImageLimits } from '../camera/image-limits';
import { readPhotoFile } from '../camera/photo-file';
import { prepareImage } from '../lib/images/prepare-image';
import { supabase } from '../lib/supabase';
import {
  entryImagePath,
  hasPendingUploads,
  updateImage,
  uploadedPaths,
  type EntryImage,
} from './entry-image-state';
import { uploadEntryImage } from './upload-entry-image';

/**
 * Formdaki görsellerin yüklenmesi (GNL-1.5-T4). Her görsel eklenince ayrı ayrı yüklenir ve kendi
 * ilerlemesini taşır. Başarısız görsel "Tekrar dene" ile aynı yola yeniden yüklenir.
 *
 * `entryId`: form açılınca üretilen kayıt kimliği; dosyalar bu kimliğin klasörüne yüklenir ve kayıt
 * aynı kimlikle eklenir (kaydetme ve kayda bağlama 25'te).
 * Form kapanırsa süren yüklemeler iptal edilir; yüklenmiş ama kayda bağlanmamış dosyaların temizliği 25'te.
 *
 * Boyut ve biçim yüklenecek dosyada, prepareImage'dan sonra denetlenir (GNL-1.5-T3): ham fotoğraf sınırı
 * aşabilir ama küçültülmüş hali sığar. Uymayan görsel listeden çıkar ve `notice` ile bildirilir.
 */
export function useEntryImageUploads(entryId: string) {
  const [images, setImages] = useState<EntryImage[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const limitsRef = useRef<ImageLimits | null>(null);
  const nextKey = useRef(1);
  const controllers = useRef(new Map<number, AbortController>());

  useEffect(() => {
    const running = controllers.current;
    return () => {
      running.forEach((controller) => controller.abort());
      running.clear();
    };
  }, []);

  const patch = useCallback((key: number, change: Partial<Omit<EntryImage, 'key'>>) => {
    setImages((current) => updateImage(current, key, change));
  }, []);

  const run = useCallback(
    async (key: number, sourceUri: string, preparedUri: string | null) => {
      const controller = new AbortController();
      controllers.current.set(key, controller);
      try {
        let fileUri = preparedUri;
        if (!fileUri) {
          patch(key, { status: 'preparing', progress: 0 });
          // Yüklemeden önce mutlaka: küçültür, JPG'ye çevirir, konum verisini düşürür (#37).
          fileUri = (await prepareImage(sourceUri)).uri;
          if (controller.signal.aborted) return;
          // prepareImage her zaman JPG yazar. Uymayan dosya yüklenmez; tekrar denemek sonucu değiştirmez.
          const limits = limitsRef.current;
          const check = limits
            ? checkImageFile(readPhotoFile(fileUri, 'jpg'), limits)
            : ({ ok: false, message: 'Görsel ayarları okunamadı. Tekrar dene.' } as const);
          if (!check.ok) {
            setImages((current) => current.filter((item) => item.key !== key));
            setNotice(check.message);
            return;
          }
          patch(key, { preparedUri: fileUri });
        }

        const { data, error } = await supabase.auth.getSession();
        if (error || !data.session) throw error ?? new Error('Oturum yok');
        const path = entryImagePath(data.session.user.id, entryId, key);

        patch(key, { status: 'uploading', progress: 0, storagePath: path });
        let shown = 0;
        await uploadEntryImage({
          fileUri,
          path,
          accessToken: data.session.access_token,
          signal: controller.signal,
          onProgress: (sent) => {
            // Bildirilen ilerleme telefonun gönderim belleğine yazılan bayttır; sunucu onaylayana kadar
            // %100 gösterilmez (küçük dosya belleğe bir anda sığar, yanıt ise sonra gelir).
            const progress = Math.min(sent, 0.99);
            // Her yüzde değişiminde bir kez günceller; sık gelen bildirimler ekranı yormaz.
            if (Math.floor(progress * 100) === Math.floor(shown * 100)) return;
            shown = progress;
            patch(key, { progress });
          },
        });
        patch(key, { status: 'uploaded', progress: 1 });
      } catch (e) {
        if (controller.signal.aborted) return;
        console.error('Görsel yüklenemedi', e);
        patch(key, { status: 'failed' });
      } finally {
        controllers.current.delete(key);
      }
    },
    [entryId, patch],
  );

  /** Kameradan onaylanan görseli listeye ekler ve hemen yüklemeye başlar. */
  const add = useCallback(
    (sourceUri: string, limits: ImageLimits) => {
      limitsRef.current = limits;
      setNotice(null);
      const key = nextKey.current++;
      setImages((current) => [
        ...current,
        { key, sourceUri, preparedUri: null, status: 'preparing', progress: 0, storagePath: '' },
      ]);
      void run(key, sourceUri, null);
    },
    [run],
  );

  /** Başarısız görseli yeniden dener; hazırlanmışsa yalnız yükleme tekrarlanır. */
  const retry = useCallback(
    (key: number) => {
      const image = images.find((item) => item.key === key);
      if (!image || image.status !== 'failed') return;
      // Durum hemen değişir: iki hızlı basış iki yükleme başlatmaz.
      patch(key, { status: image.preparedUri ? 'uploading' : 'preparing', progress: 0 });
      void run(key, image.sourceUri, image.preparedUri);
    },
    [images, patch, run],
  );

  return {
    images,
    /** Son eklenen görsel sınıra uymadığı için eklenmediyse kullanıcıya gösterilecek metin. */
    notice,
    add,
    retry,
    /** Hazırlanan ya da yüklenen görsel varken "Kaydet" bekler. */
    pending: hasPendingUploads(images),
    /** Kayda bağlanacak yollar (25). */
    uploadedPaths: uploadedPaths(images),
  };
}
