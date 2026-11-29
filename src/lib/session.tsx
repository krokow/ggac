'use client';
/**
 * Session et panier côté navigateur.
 * En démo (GitHub Pages) : profils simulés et date simulée, tout est stocké dans le navigateur.
 * En production : la session vient du serveur (cookie httpOnly), ce contexte ne fait que l'exposer.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { CartLine, Order, User } from './types';
import { DEMO_ORDERS, DEMO_USERS, LOCAL_ACCOUNT } from '@/content/demo';

type ProfileKey = keyof typeof DEMO_USERS | 'visiteur' | 'local';

interface SessionState {
  ready: boolean;
  user: User | null;
  profile: ProfileKey;
  setProfile: (p: ProfileKey) => void;
  /** Date de référence (simulable en démo pour tester le cycle d'adhésion) */
  now: Date;
  simulatedDate: string | null;
  setSimulatedDate: (d: string | null) => void;
  updateUser: (patch: Partial<User>) => void;
  logout: () => void;
  // panier
  cart: CartLine[];
  addToCart: (l: CartLine) => void;
  setQty: (ref: string, format: CartLine['format'], qty: number, luxe?: boolean) => void;
  removeLine: (ref: string, format: CartLine['format'], luxe?: boolean) => void;
  clearCart: () => void;
  // commandes (démo)
  orders: Order[];
  addOrder: (o: Order) => void;
}

const Ctx = createContext<SessionState | null>(null);
const KEY = 'ggac-demo-v1';

function read<T>(k: string, fallback: T): T {
  try {
    const v = localStorage.getItem(`${KEY}:${k}`);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}
function save(k: string, v: unknown) {
  try {
    localStorage.setItem(`${KEY}:${k}`, JSON.stringify(v));
  } catch {
    /* navigation privée */
  }
}

const sameLine = (a: CartLine, ref: string, format: string, luxe?: boolean) =>
  a.ref === ref && a.format === format && !!a.luxe === !!luxe;

export function SessionProvider({ children }: { children: React.ReactNode }) {
  const [ready, setReady] = useState(false);
  const [profile, setProfileState] = useState<ProfileKey>('visiteur');
  const [patches, setPatches] = useState<Record<string, Partial<User>>>({});
  const [simulatedDate, setSimDate] = useState<string | null>(null);
  const [cart, setCart] = useState<CartLine[]>([]);
  const [extraOrders, setExtraOrders] = useState<Order[]>([]);

  useEffect(() => {
    setProfileState(read('profile', 'visiteur'));
    setPatches(read('patches', {}));
    setSimDate(read('date', null));
    setCart(read('cart', []));
    setExtraOrders(read('orders', []));
    setReady(true);
  }, []);

  useEffect(() => { if (ready) save('profile', profile); }, [profile, ready]);
  useEffect(() => { if (ready) save('patches', patches); }, [patches, ready]);
  useEffect(() => { if (ready) save('date', simulatedDate); }, [simulatedDate, ready]);
  useEffect(() => { if (ready) save('cart', cart); }, [cart, ready]);
  useEffect(() => { if (ready) save('orders', extraOrders); }, [extraOrders, ready]);

  const user = useMemo<User | null>(() => {
    if (profile === 'visiteur') return null;
    const base = profile === 'local' ? LOCAL_ACCOUNT : DEMO_USERS[profile];
    return base ? { ...base, ...(patches[base.id] ?? {}) } : null;
  }, [profile, patches]);

  const now = useMemo(() => (simulatedDate ? new Date(simulatedDate + 'T12:00:00') : new Date()), [simulatedDate]);

  const updateUser = useCallback(
    (patch: Partial<User>) => {
      if (!user) return;
      setPatches((p) => ({ ...p, [user.id]: { ...(p[user.id] ?? {}), ...patch } }));
    },
    [user],
  );

  const addToCart = useCallback((l: CartLine) => {
    setCart((c) => {
      const i = c.findIndex((x) => sameLine(x, l.ref, l.format, l.luxe));
      if (i < 0) return [...c, l];
      if (l.format === 'numerique') return c; // une seule licence numérique
      const n = [...c];
      n[i] = { ...n[i], qty: n[i].qty + l.qty };
      return n;
    });
  }, []);

  const value: SessionState = {
    ready,
    user,
    profile,
    setProfile: setProfileState,
    now,
    simulatedDate,
    setSimulatedDate: setSimDate,
    updateUser,
    logout: () => setProfileState('visiteur'),
    cart,
    addToCart,
    setQty: (ref, format, qty, luxe) =>
      setCart((c) => c.map((x) => (sameLine(x, ref, format, luxe) ? { ...x, qty: Math.max(1, qty) } : x))),
    removeLine: (ref, format, luxe) => setCart((c) => c.filter((x) => !sameLine(x, ref, format, luxe))),
    clearCart: () => setCart([]),
    orders: [...extraOrders, ...DEMO_ORDERS],
    addOrder: (o) => setExtraOrders((x) => [o, ...x]),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useSession hors SessionProvider');
  return v;
}

export type { ProfileKey };
