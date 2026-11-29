import type { Metadata } from 'next';
import { SITE } from '@/content/site';
import { PageHead } from '@/components/PageHead';
import { ContactForm } from '@/components/ContactForm';
import { Icon } from '@/components/Icon';

export const metadata: Metadata = { title: 'Nous écrire' };

export default function Contact() {
  return (
    <>
      <PageHead title="Nous écrire" crumbs={[{ label: 'Contact' }]} lead="Choisissez l’objet de votre message : il sera transmis directement au bénévole concerné." />
      <div className="wrap with-aside with-aside--right">
        <ContactForm />
        <aside className="stack">
          <div className="panel">
            <h3>Coordonnées</h3>
            <p className="small"><Icon name="mail" size={16} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            <p className="small">{SITE.postal.map((l) => <span key={l}>{l}<br /></span>)}</p>
            <h3>Local</h3>
            <p className="small">{SITE.local.label}<br />{SITE.local.street}<br />{SITE.local.city}</p>
            <p className="small muted" style={{ marginBottom: 0 }}>{SITE.permanences}</p>
          </div>
        </aside>
      </div>
    </>
  );
}
