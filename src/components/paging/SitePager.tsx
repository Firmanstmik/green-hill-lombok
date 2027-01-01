import type { RefObject } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';
import type { Pages } from '@/lib/usePages';
import { Pager } from './Pager';

/** The pager in the visitor's language. */
export function SitePager({ pages, top }: { pages: Pages<unknown>; top?: RefObject<HTMLElement> }) {
  const { t } = useLanguage();
  return (
    <Pager
      pages={pages}
      top={top}
      words={{
        label: t('common.pager.label'),
        previous: t('common.pager.previous'),
        next: t('common.pager.next'),
        page: t('common.pager.page'),
        position: t('common.pager.position'),
        range: t('common.pager.range'),
      }}
    />
  );
}
