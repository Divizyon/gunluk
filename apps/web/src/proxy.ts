import type { NextRequest } from "next/server";
import { oturumuYenile } from "@/lib/supabase/proxy";

export async function proxy(request: NextRequest) {
  return oturumuYenile(request);
}

export const config = {
  matcher: [
    // Statik dosyalar ve görseller hariç tüm istekler
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
