// Tasarım sistemi §4.7: kart gölgesi (düzey 1) `0 5px 35px rgba(30,34,40,.07)`. Bir öğe ya kenarlık ya gölge alır.
export const CARD_SHADOW = {
  shadowColor: '#1E2228',
  shadowOpacity: 0.07,
  shadowRadius: 17,
  shadowOffset: { width: 0, height: 5 },
  elevation: 1,
} as const;
