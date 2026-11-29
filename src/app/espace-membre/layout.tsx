import type { Metadata } from 'next';
import { MemberShell } from '@/components/member/MemberShell';

export const metadata: Metadata = { title: { default: 'Espace membre', template: '%s — Espace membre G.G.A.C.' } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return <MemberShell>{children}</MemberShell>;
}
