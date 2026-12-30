import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import PrivacyDoc from '@/components/PrivacyDoc';
import {routing} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';

/**
 * The privacy notice without the site around it: no navigation, no footer, no
 * link into the website. The Google Play app and its store listing link here.
 * Google allows a link to a privacy page only "as long as the webpage does not
 * eventually lead to" a way to pay outside Google Play, and the normal page's
 * navigation reaches the order form.
 *
 * The only internal links are the other languages of this same page; the audit
 * fails the build on any other. Same text as `/privacy/`, so it is kept out of
 * the search index and the sitemap.
 */

type Props = {
  params: Promise<{locale: string}>;
};

const PATH = '/privacy/app/';

export function generateStaticParams() {
  return routing.locales.map((locale) => ({locale}));
}

export async function generateMetadata({params}: Props): Promise<Metadata> {
  const {locale} = await params;
  const t = await getTranslations({locale, namespace: 'privacy'});

  return {
    ...pageMetadata({
      locale,
      path: PATH,
      title: t('metaTitle'),
      description: t('metaDescription'),
      type: 'article',
    }),
    robots: {index: false, follow: false},
  };
}

export default async function PrivacyAppPage({params}: Props) {
  const {locale} = await params;
  setRequestLocale(locale);
  const t = await getTranslations({locale, namespace: 'nav'});

  return (
    <main
      style={{
        background: 'var(--ink)',
        color: 'rgba(255,255,255,0.92)',
        minHeight: '100vh',
        padding: '2rem 1.5rem 6rem',
      }}
    >
      <header
        style={{
          maxWidth: '760px',
          margin: '0 auto 2.5rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'baseline',
          gap: '1rem',
          flexWrap: 'wrap',
        }}
      >
        <span
          style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1.25rem',
            letterSpacing: '0.04em',
            color: '#fff',
          }}
        >
          PDR Kalk
        </span>
        <nav aria-label={t('language')} style={{display: 'flex', gap: '0.25rem'}}>
          {routing.locales.map((l) => (
            <a
              key={l}
              href={`/${l}${PATH}`}
              hrefLang={l}
              lang={l}
              aria-current={l === locale ? 'page' : undefined}
              className="tap-link"
              style={{
                padding: '0.5rem 0.6rem',
                fontFamily: 'var(--font-display)',
                fontWeight: 700,
                letterSpacing: '0.06em',
                textDecoration: l === locale ? 'underline' : 'none',
                color: l === locale ? '#fff' : 'var(--steel)',
              }}
            >
              {l.toUpperCase()}
            </a>
          ))}
        </nav>
      </header>
      <PrivacyDoc />
    </main>
  );
}
