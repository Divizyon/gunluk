// processPicked'in cihazdaki gerçek hazırlama ve ölçme işleri.

import { prepareImage } from '../../lib/images/prepare-image';
import type { ProcessDeps } from './process-picked';

export const deviceProcessDeps: ProcessDeps = {
  // Epic 1'deki işlem (GNL-1.7-T1): uzun kenar 1.600 px, JPG, konum (EXIF) verisi silinir.
  prepareImage: async (uri) => {
    const prepared = await prepareImage(uri);
    return { uri: prepared.uri, mimeType: prepared.mimeType };
  },
  // Yerel dosya adresinden boyut okumak için ek paket gerekmez: dosya blob olarak açılır.
  measureSize: async (uri) => {
    const response = await fetch(uri);
    const blob = await response.blob();
    return blob.size;
  },
};
