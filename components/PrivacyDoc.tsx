import {useTranslations} from 'next-intl';
import LegalDoc, {type LegalSection} from '@/components/LegalDoc';

/**
 * The privacy notice, rendered from `privacy.sections`. Two pages show it: the
 * normal page with the site navigation and the plain page the Google Play app
 * links to (`/{locale}/privacy/app/`). One text, so the two cannot drift.
 *
 * The notice covers the website, the contact and order forms and the app
 * (trial activation, update check, Google Play, optional AI scanner). The
 * section with the id `ai-privacy` is linked from the Integrations block —
 * keep that id.
 */
export default function PrivacyDoc() {
  const t = useTranslations('privacy');

  return (
    <LegalDoc
      title={t('title')}
      lastUpdated={t('lastUpdated')}
      intro={t('intro')}
      sections={t.raw('sections') as LegalSection[]}
    />
  );
}
