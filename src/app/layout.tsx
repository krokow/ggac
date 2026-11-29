import type { Metadata, Viewport } from 'next';
import '@fontsource-variable/schibsted-grotesk/wght.css';
import '@fontsource/source-sans-3/latin-400.css';
import '@fontsource/source-sans-3/latin-400-italic.css';
import '@fontsource/source-sans-3/latin-600.css';
import '@fontsource/source-sans-3/latin-700.css';
import '@/styles/base.css';
import '@/styles/layout.css';
import '@/styles/ui.css';
import '@/styles/pages.css';
import '@/styles/member.css';
import '@/styles/admin.css';
import '@/styles/motion.css';
import { SessionProvider } from '@/lib/session';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { DemoBar } from '@/components/DemoBar';
import { Motion } from '@/components/Motion';
import { SITE } from '@/content/site';

export const metadata: Metadata = {
  title: { default: `${SITE.short} — ${SITE.name}`, template: `%s — ${SITE.short}` },
  description:
    'Association de généalogie du Cambrésis : permanences à Escaudœuvres, revue Farda, dictionnaires des familles, bases de données et entraide pour vos recherches sur 213 communes.',
  icons: { icon: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ''}/img/favicon.png` },
};

export const viewport: Viewport = { themeColor: '#ffffff', width: 'device-width', initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <SessionProvider>
          <Header />
          <main id="contenu">{children}</main>
          <Footer />
          <DemoBar />
          <Motion />
        </SessionProvider>
      </body>
    </html>
  );
}
