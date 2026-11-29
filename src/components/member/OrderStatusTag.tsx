import type { OrderStatus } from '@/lib/types';

export const ORDER_STATUS: Record<OrderStatus, { label: string; cls: string }> = {
  en_attente_paiement: { label: 'En attente de règlement', cls: 'tag--alerte' },
  payee: { label: 'Payée', cls: 'tag--azur' },
  preparee: { label: 'Préparée', cls: 'tag--or' },
  envoyee: { label: 'Envoyée', cls: 'tag--vert' },
  annulee: { label: 'Annulée', cls: '' },
};

export function OrderStatusTag({ status }: { status: OrderStatus }) {
  const s = ORDER_STATUS[status];
  return <span className={`tag ${s.cls}`}>{s.label}</span>;
}
