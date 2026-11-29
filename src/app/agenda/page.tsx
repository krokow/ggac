import type { Metadata } from 'next';
import { AGENDA } from '@/content/agenda';
import { SITE } from '@/content/site';
import { PageHead } from '@/components/PageHead';
import { UpcomingEvents } from '@/components/home/HomeAgenda';
import { PermanenceList } from '@/components/PermanenceList';

export const metadata: Metadata = { title: 'Agenda' };

export default function Agenda() {
  return (
    <>
      <PageHead title="Agenda" crumbs={[{ label: 'L’association', href: '/association/presentation' }, { label: 'Agenda' }]} lead="Permanences au local et manifestations auxquelles participe l’association." />
      <div className="wrap with-aside--right with-aside">
        <div>
          <h2>Manifestations</h2>
          <UpcomingEvents events={AGENDA.filter((r) => r.kind === 'manifestation')} compact={false} max={20} />
        </div>
        <aside>
          <div className="panel">
            <h2 style={{ fontSize: '1.3rem' }}>Permanences</h2>
            <p className="small">
              Au local du G.G.A.C., {SITE.local.label.toLowerCase()}, {SITE.local.street} à Escaudœuvres. {SITE.permanences}
            </p>
            <p className="small muted">{SITE.local.parking}</p>
            <p className="small muted">
              Accès réservé aux membres à jour de leur cotisation, sur présentation de la carte d’adhérent. Ordinateurs, généathèque de plus
              de {SITE.actes} d’actes numérisés, Geneanet et Filae en version privilège, Généatique et Heredis.
            </p>
            <PermanenceList />
          </div>
        </aside>
      </div>
    </>
  );
}
