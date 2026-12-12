// YALNIZ YEREL DENEME (Expo Go): VisionCamera Expo Go'da yok; statik import bütün uygulamayı düşürür.
// Burada kamera ancak açılınca yüklenir; Expo Go'da yüklenemez ve ekran boş kalır. COMMIT'LENMEZ.
import { lazy, Suspense, type ComponentProps } from 'react';

const Inner = lazy(() => import('./CameraCapture'));

export type { CapturedPhoto } from './CameraCapture';

export default function CameraCapture(props: ComponentProps<typeof Inner>) {
  return (
    <Suspense fallback={null}>
      <Inner {...props} />
    </Suspense>
  );
}
