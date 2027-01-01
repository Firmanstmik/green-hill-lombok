import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { plain, type PreviewTarget, type ToPreview } from '@/content/previewBridge';
import { writeOpportunityPreview } from '@/lib/opportunityPreview';
import { LivePreview, type Pick, type SideDevice } from '../content/LivePreview';
import { fieldRoute, findElsewhere } from '../content/fieldIndex';
import { useContentRows } from '../data/queries';
import type { Opportunity, StepId } from '../domain/opportunity';
import { usePreviewRow } from '../opportunityActions';
import { useAdminPath } from '../paths';

/** What the page shows, with the step and the label of the field that holds it. */
export type Shown = { text: string; step: StepId; label: string };

export function shownTexts(o: Opportunity): Shown[] {
  const list: Shown[] = [
    { text: o.title, step: 'basics', label: 'Title' },
    { text: o.reference, step: 'basics', label: 'Reference' },
    { text: o.summary, step: 'basics', label: 'Summary' },
    { text: o.type, step: 'basics', label: 'Type' },
    { text: o.address, step: 'location', label: 'Location shown' },
    { text: o.area, step: 'location', label: 'Area' },
    { text: o.region, step: 'location', label: 'Region' },
    { text: o.roadAccess, step: 'location', label: 'Road access' },
    { text: o.utilities, step: 'location', label: 'Utilities' },
    { text: o.landSize ? `${o.landSize.toLocaleString('en-US')} m²` : '', step: 'specifications', label: 'Land size' },
    { text: o.buildingArea ? `${o.buildingArea.toLocaleString('en-US')} m²` : '', step: 'specifications', label: 'Building area' },
    { text: o.tenure, step: 'specifications', label: 'Tenure' },
    { text: o.zoning, step: 'specifications', label: 'Zoning' },
    { text: o.developmentStatus, step: 'specifications', label: 'Development status' },
    { text: o.yearBuilt, step: 'specifications', label: 'Year built' },
    { text: o.furnishing, step: 'specifications', label: 'Furnishing' },
    { text: o.developerName, step: 'specifications', label: 'Developer' },
    { text: o.whyGreenHill, step: 'story', label: 'Why Green Hill' },
    { text: o.developmentPotential, step: 'story', label: 'Development potential' },
  ];
  return list.filter((item) => item.text.trim());
}

/** Places on the page that stand for a field whatever they say. */
const PLACES: Record<string, { step: StepId; label: string }> = {
  '.gh-pr-photos': { step: 'media', label: '' },
  '.gh-pr-price': { step: 'basics', label: 'Price' },
  '.gh-pr-ref': { step: 'basics', label: 'Reference' },
  '.gh-pr-story': { step: 'story', label: '' },
};

export function fieldBehind(o: Opportunity, { texts, anchors }: { texts: string[]; anchors: string[] }): { step: StepId; label: string } | null {
  const place = anchors.find((anchor) => PLACES[anchor]);
  if (place) return PLACES[place];
  const shown = shownTexts(o);
  for (const text of texts) {
    const hit = shown.find((item) => plain(item.text) === plain(text));
    if (hit) return hit;
  }
  return null;
}

/** The opportunity's own public page beside its editor, following every keystroke. */
export function OpportunityLive({
  o,
  target,
  onOpen,
  onHide,
  device,
  onDevice,
}: {
  o: Opportunity;
  target: PreviewTarget | null;
  onOpen: (step: StepId, label: string) => void;
  onHide: () => void;
  device: SideDevice;
  onDevice: (device: SideDevice) => void;
}) {
  const build = usePreviewRow();
  const { admin, site, language } = useAdminPath();
  const navigate = useNavigate();
  const rows = useContentRows();
  const [page, setPage] = useState<{ path: string; content: ToPreview } | null>(null);
  const opened = useRef('');

  useEffect(() => {
    let active = true;
    void build(o)
      .then(({ key, path, row }) => {
        if (!active) return;
        // The page reads this once, when it opens; after that it is told of each change.
        if (opened.current !== path) writeOpportunityPreview(key, row);
        opened.current = path;
        setPage({ path, content: { type: 'gh-cms:opportunity', row } });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [build, o]);

  const pick = (message: Pick) => {
    const field = fieldBehind(o, message);
    if (field) return onOpen(field.step, field.label);
    const locale = language as 'en' | 'id' | 'nl' | 'es';
    const other = findElsewhere(rows.data ?? [], locale, null, message.texts, message.image);
    if (!other) return;
    toast(`This is edited in ${other.page.title} › ${other.section.title}`, {
      action: { label: 'Open', onClick: () => navigate(admin(fieldRoute(other.page, other.section, other.key, locale))) },
    });
  };

  if (!page) return null;
  return (
    <LivePreview
      key={page.path}
      url={`${site(page.path)}?preview=1&cms-preview=1&cms-edit=1`}
      content={page.content}
      target={target}
      device={device}
      onDevice={onDevice}
      onPick={pick}
      onHide={onHide}
    />
  );
}
