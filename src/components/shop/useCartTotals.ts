'use client';
import { BOOK_MAP } from '@/content/catalogue';
import { useSession } from '@/lib/session';
import { linePrice, shippingQuote } from '@/lib/rules';

export function useCartTotals() {
  const { cart, user, now } = useSession();
  const lines = cart
    .map((l) => {
      const book = BOOK_MAP.get(l.ref);
      if (!book) return null;
      const p = linePrice(l, book, user, now);
      return { ...l, book, unit: p.unit, total: p.total };
    })
    .filter((x): x is NonNullable<typeof x> => !!x);
  const subtotal = lines.reduce((s, l) => s + l.total, 0);
  const ship = shippingQuote(cart, BOOK_MAP);
  return { lines, subtotal, ship, total: subtotal + ship.price };
}
