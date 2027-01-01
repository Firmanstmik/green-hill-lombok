import { Photo } from '@/components/media/Photo';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { GhIconArrow, GhIconWhatsApp } from '@/components/brand/GhIcons';
import { HomeHeading } from '@/components/home/HomeHeading';
import { ReeceScene } from '@/components/home/reece/ReeceScene';
import { useSectionMotion } from '@/components/home/useSectionMotion';
import { InvestorProfileForm, type EnquiryOpportunity } from '@/components/enquiry/InvestorProfileForm';
import { useLanguage } from '@/contexts/LanguageContext';
import { useContentImage } from '@/content/hooks';
import { buildWhatsAppUrl, getPublicWhatsAppUrl } from '@/lib/contact';
import { trackContact } from '@/lib/analytics';
import { demoOpportunities as demoProperties, type Property } from '@/data/mockData';
import { publicOpportunityByKey } from '@/lib/publicOpportunities';
import { fetchPrivateTeaser } from '@/lib/privateTeasers';
import { isSupabaseConfigured } from '@/lib/supabase';
import { applyPageSeo } from '@/lib/seo';
import { useOpportunityPrice } from '@/lib/opportunityPrice';
import {
  isSampleOpportunity,
  landSizeLabel,
  opportunityImage,
  opportunityLensOf,
} from '@/components/properties/opportunityMeta';
import { wholeWords } from '@/lib/wholeWords';
import hillsPhoto from '@/assets/greenhill/enquire/enquire-hills.webp';

/**
 * Investor profile (brief §9): "I've got £150,000 to invest in Lombok. Where
 * would you put it?" — the conversation Green Hill wants to start.
 * `?opportunity=<id|slug>` attaches a public opportunity; `?private=<ref>`
 * a Green Hill Private teaser (which switches to the §21 qualification form).
 */
type BriefRecord = Property & {
  summary?: string;
  area?: string;
  region?: string;
  price_on_request?: boolean;
  price_amount?: number | null;
  price_currency?: string;
  price_display?: string;
  price_amount_max?: number | null;
};

const TYPE_KEY: Record<string, string> = {
  land: 'properties.archive.land',
  villa: 'properties.exampleVilla',
  development: 'properties.archive.development',
  private: 'properties.archive.private',
};

function textOf(value: unknown): string {
  return typeof value === 'string' ? value.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() : '';
}

function imageList(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (typeof item === 'string' && item.trim()) return [item.trim()];
    if (item && typeof item === 'object' && typeof (item as { url?: unknown }).url === 'string') {
      const url = (item as { url: string }).url.trim();
      return url ? [url] : [];
    }
    return [];
  });
}

function briefFromRow(row: Record<string, unknown>): BriefRecord {
  const images = imageList(row.images);
  const cover = textOf(row.image_url) || textOf(row.image);
  const area = textOf(row.area);
  const region = textOf(row.region);
  const address = textOf(row.address) || [area, region].filter(Boolean).join(', ');
  const metres = Number(row.land_size ?? row.m2 ?? row.sqft);
  const surface = textOf(row.surface_area) || textOf(row.surfaceArea);
  const features =
    row.features && typeof row.features === 'object' ? (row.features as Record<string, string>) : {};
  return {
    id: String(row.id ?? ''),
    title: textOf(row.title),
    address,
    price: Number(row.price) || 0,
    priceType: 'sale',
    bedrooms: Number(row.bedrooms) || 0,
    bathrooms: Number(row.bathrooms) || 0,
    sqft: Number.isFinite(metres) && metres > 0 ? metres : 0,
    status: 'sale',
    image: images[0] || cover,
    images: images.length > 0 ? images : cover ? [cover] : [],
    featured: false,
    type: textOf(row.type) || textOf(row.property_type),
    listingCode: textOf(row.listing_code) || textOf(row.listingCode) || undefined,
    surfaceArea: surface || undefined,
    description: textOf(row.summary) || textOf(row.description),
    features,
    summary: textOf(row.summary) || textOf(row.description),
    area,
    region,
    price_on_request: row.price_on_request === true || row.priceOnRequest === true,
    price_amount: row.price_amount == null ? null : Number(row.price_amount),
    price_currency: textOf(row.price_currency) || undefined,
    price_display: textOf(row.price_display) || undefined,
    price_amount_max: row.price_amount_max == null ? null : Number(row.price_amount_max),
  };
}

export default function Enquire() {
  const { t, language } = useLanguage();
  const [params] = useSearchParams();
  const main = useRef<HTMLElement>(null);
  useSectionMotion(main);
  const view = useContentImage('enquiry.photo', hillsPhoto);
  const share = useContentImage('enquiry.seo.image', '');
  const opportunityKey = params.get('opportunity');
  const privateKey = params.get('private');
  const [record, setRecord] = useState<BriefRecord | null>(null);
  const whatsappUrl = getPublicWhatsAppUrl();
  const variant = privateKey ? 'private' : 'standard';
  const priced = useOpportunityPrice(record ?? {});
  const price = record ? priced ?? t('selected.priceOnRequest') : '';
  const size = record ? landSizeLabel(record) ?? '' : '';
  const lens = record ? opportunityLensOf(record) : 'other';
  const typeLabel = record && TYPE_KEY[lens] ? t(TYPE_KEY[lens]) : record?.type || '';
  const place = record
    ? [record.area, record.region].filter(Boolean).join(', ') || record.address
    : '';
  const facts = [place, typeLabel, size, price].filter(Boolean).join(' · ');
  const messageDraft = record
    ? t(variant === 'private' ? 'enquiry.form.privateBriefingDraft' : 'enquiry.form.briefingDraft')
        .replace('{title}', record.title)
        .replace('{facts}', facts ? ` (${facts})` : '')
    : '';
  const opportunity: EnquiryOpportunity | null = record
    ? {
        id: record.id || null,
        title: record.title,
        reference: record.listingCode,
        place,
        kind: typeLabel,
        size,
        price,
        image: opportunityImage(record),
        summary: record.summary,
      }
    : null;

  useEffect(() => {
    return applyPageSeo({
      title: t('enquiry.page.seoTitle'),
      description: t('enquiry.page.seoDescription'),
      canonicalPath: `/${language}/enquire`,
      lang: language,
      image: share.src || undefined,
    });
  }, [t, language, share.src]);

  useEffect(() => {
    let active = true;
    const resolve = async () => {
      if (privateKey) {
        const teaser = await fetchPrivateTeaser(privateKey);
        if (active) setRecord(teaser ? briefFromRow(teaser) : null);
        return;
      }
      if (!opportunityKey) {
        if (active) setRecord(null);
        return;
      }
      if (!isSupabaseConfigured) {
        const demo = demoProperties.find((item) => item.id === opportunityKey);
        if (active) setRecord(demo ? briefFromRow(demo as unknown as Record<string, unknown>) : null);
        return;
      }
      const { data } = await publicOpportunityByKey(opportunityKey).maybeSingle();
      if (active) setRecord(data ? briefFromRow(data as Record<string, unknown>) : null);
    };
    void resolve();
    return () => {
      active = false;
    };
  }, [opportunityKey, privateKey]);

  const title = opportunity
    ? t('enquiry.page.opportunityTitle').replace('{title}', opportunity.title)
    : t(variant === 'private' ? 'enquiry.page.privateTitle' : 'enquiry.page.title');
  const lead = t(opportunity ? 'enquiry.page.opportunityLead' : variant === 'private' ? 'enquiry.page.privateLead' : 'enquiry.page.lead');

  return (
    <div className="gh-home gh-en-page">
      <Navbar />
      <div className="gh-home__sheet">
        <main ref={main} className="gh-app-shell-main">
          <section className="gh-en" aria-labelledby="gh-enquire-title">
            <div className="gh-en__side">
              <div className="gh-en__words">
                <p className="gh-home__from">{t(variant === 'private' ? 'enquiry.page.privateEyebrow' : 'enquiry.page.eyebrow')}</p>
                <HomeHeading as="h1" id="gh-enquire-title" text={title} />
                <p>{wholeWords(lead)}</p>
                {whatsappUrl ? (
                  <a
                    className="gh-en__direct"
                    href={buildWhatsAppUrl(t('hero.whatsappMessage'))}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackContact({ channel: 'whatsapp', form: 'enquire-direct' })}
                  >
                    <i aria-hidden><GhIconWhatsApp size={24} /></i>
                    <span>
                      {t('enquiry.page.direct')} <b>{t('enquiry.page.directLink')}</b>
                    </span>
                    <GhIconArrow size={18} aria-hidden />
                  </a>
                ) : null}
              </div>
              {opportunity ? (
                <article className="gh-en__brief">
                  {opportunity.image ? <Photo src={opportunity.image} alt="" width={640} height={480} /> : null}
                  <div>
                    <h2>{opportunity.title}</h2>
                    {isSampleOpportunity(record ?? {}) ? <span className="gh-en__sample">{t('properties.archive.sampleLabel')}</span> : null}
                    <ul>
                      {[place, typeLabel, size, price].filter(Boolean).map((fact) => (
                        <li key={fact}>{fact}</li>
                      ))}
                    </ul>
                    {opportunity.summary ? <p>{opportunity.summary}</p> : null}
                  </div>
                </article>
              ) : (
                <div className="gh-view gh-en__view">
                  <Photo src={view.src} alt="" style={{ objectPosition: view.focus }} width={1600} height={1302} />
                  <ReeceScene name="greet" />
                </div>
              )}
            </div>
            <div className="gh-en__form gh-form">
              <InvestorProfileForm variant={variant} opportunity={opportunity} messageDraft={messageDraft} />
            </div>
          </section>
        </main>
        <Footer />
      </div>
    </div>
  );
}
