/**
 * Green Hill content model (Phase 7A).
 *
 * This is NOT a page builder. Each page below is a fixed Green Hill concept
 * with fixed sections; the layout stays in code. Reece edits the words and
 * the images, never the structure.
 *
 * Field keys are the site's own copy keys (src/lib/i18n/translations). When a
 * field has never been edited, the approved copy that ships with the site is
 * shown. Keys that start with `cms.` have no shipped copy: they only appear
 * on the site once Reece fills them in (for example extra Buying topics).
 */

export const CONTENT_LOCALES = ['en', 'id', 'nl', 'es'] as const;
export type ContentLocale = (typeof CONTENT_LOCALES)[number];
export const LOCALE_LABEL: Record<ContentLocale, string> = {
  en: 'English',
  id: 'Indonesian',
  nl: 'Dutch',
  es: 'Spanish',
};

export type PageKey =
  | 'home'
  | 'about'
  | 'whyLombok'
  | 'buying'
  | 'private'
  | 'opportunities'
  | 'notes'
  | 'enquire'
  | 'site'
  | 'seo';

export type FieldKind = 'line' | 'text' | 'email' | 'phone' | 'url' | 'number' | 'place';

export type FieldDef = {
  key: string;
  label: string;
  help?: string;
  kind: FieldKind;
  /** The same value in every language (contact details, numbers). */
  shared?: boolean;
  /** Must have a value before the page can be published. */
  required?: boolean;
  /** Text uses "|" to start a new line in the design. */
  lines?: boolean;
  max?: number;
  min?: number;
  /** Small heading in the editor; fields after it belong to it until the next one. */
  group?: string;
};

export type MediaDef = {
  slot: string;
  label: string;
  help?: string;
  /** The part that stays in view can be chosen, unless the picture is shown whole. */
  focal?: boolean;
  /** Key of the localized field holding the image description. */
  altKey?: string;
};

export type SectionDef = {
  id: string;
  title: string;
  lead?: string;
  fields: FieldDef[];
  media?: MediaDef[];
  /** Where this section stands on the public page; the live preview goes there. */
  anchor?: string;
  /** Something that is managed on another admin screen. */
  link?: { label: string; to: string };
  /** Shown on another page than the one being edited: the preview opens the first of these. */
  preview?: 'opportunity' | 'note' | 'missing';
};

export type PageDef = {
  key: PageKey;
  title: string;
  summary: string;
  /** Public path after /:lang, used for preview. Null for settings pages. */
  path: string | null;
  group: 'content' | 'settings';
  sections: SectionDef[];
};

const line = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: 'line', ...extra });
const text = (key: string, label: string, extra: Partial<FieldDef> = {}): FieldDef => ({ key, label, kind: 'text', ...extra });
const title = (key: string, label = 'Heading'): FieldDef => text(key, label, { lines: true, max: 160 });
/** Repeated items (cards, steps): a title and a text for each. */
const items = (prefix: string, keys: readonly (readonly [string, string])[], titleField = 'title', bodyField = 'body'): FieldDef[] =>
  keys.flatMap(([key, name]) => [
    line(`${prefix}.${key}.${titleField}`, name),
    text(`${prefix}.${key}.${bodyField}`, `${name}: text`),
  ]);

/** Put a small heading above a run of fields. */
const grouped = (group: string, fields: FieldDef[]): FieldDef[] => fields.map((field, i) => (i ? field : { ...field, group }));

/** One short text for each of several things (names, labels, answers). */
const words = (prefix: string, keys: readonly (readonly [string, string])[], extra: Partial<FieldDef> = {}): FieldDef[] =>
  keys.map(([key, label]) => line(`${prefix}.${key}`, label, extra));

const seoSection = (titleKey: string, descriptionKey: string, imageSlot: string): SectionDef => ({
  id: 'seo',
  title: 'Search & sharing',
  lead: 'How this page appears on Google and when shared on WhatsApp or social media.',
  fields: [
    line(titleKey, 'Title in search results', { help: 'Around 60 characters shows in full.', max: 90 }),
    text(descriptionKey, 'Description in search results', { help: 'One or two plain sentences, around 155 characters.', max: 300 }),
  ],
  media: [{ slot: imageSlot, focal: false, label: 'Sharing image', help: 'Shown when the page is shared. Landscape photographs work best.' }],
});

/** The choices of one question on the enquiry form. */
const answers = (group: string, question: string, keys: readonly string[]): FieldDef[] =>
  grouped(group, words(`enquiry.options.${question}`, keys.map((key, i) => [key, `Answer ${i + 1}`] as const), { max: 60 }));

/** Buying topics that only appear once they have a title. */
const EXTRA_TOPICS = [
  ['freeholdLeasehold', 'Freehold vs leasehold'],
  ['ptPma', 'PT PMA / company structures'],
  ['notary', 'Notaries'],
  ['roadAccess', 'Road access'],
  ['costsTaxes', 'Transaction costs & taxes'],
  ['permits', 'Building permits'],
  ['offPlan', 'Buying off-plan'],
] as const;

export const PAGES: PageDef[] = [
  {
    key: 'home',
    title: 'Homepage',
    summary: 'Every text and photograph on the homepage, section by section.',
    path: '',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Hero',
        lead: 'The first thing every visitor sees.',
        anchor: '.gh-hero',
        fields: [
          line('hero.locationLabel', 'Place, above the headline', { group: 'Opening words' }),
          title('hero.headline', 'Headline on tablets and computers'),
          title('hero.headlineMobile', 'Headline on phones'),
          text('hero.lead', 'Supporting line', { required: true }),
          line('hero.exploreOpportunities', 'Main button'),
          line('hero.founderName', 'Name', { group: 'Reece’s note' }),
          line('hero.speakWithUs', 'WhatsApp link'),
          text('hero.founderNote', 'What Reece says'),
          text('hero.whatsappMessage', 'WhatsApp message for Speak with Reece', {
            help: 'Pre-filled when the homepage hero opens WhatsApp. Opportunity pages keep their own message.',
            max: 300,
          }),
          line('hero.search', 'Search button', { group: 'Find a place', help: 'Phones show a magnifying glass instead.' }),
          line('properties.archive.location', 'Location: label'),
          line('properties.archive.allRegions', 'Location: nothing chosen'),
          line('properties.memo.type', 'Type: label'),
          line('properties.memo.landSize', 'Land size: label'),
          line('properties.archive.any', 'Type and size: nothing chosen', { help: 'These labels are also used on the Opportunities page.' }),
          line('cms.home.hero.slide1.title', 'Photograph 1', { group: 'Names of the three photographs', help: 'Read aloud by screen readers.' }),
          line('cms.home.hero.slide2.title', 'Photograph 2'),
          line('cms.home.hero.slide3.title', 'Photograph 3'),
        ],
        media: [
          { slot: 'home.hero.slide1', label: 'Hero photograph 1', altKey: 'cms.home.hero.slide1.alt' },
          { slot: 'home.hero.slide2', label: 'Hero photograph 2', altKey: 'cms.home.hero.slide2.alt' },
          { slot: 'home.hero.slide3', label: 'Hero photograph 3', altKey: 'cms.home.hero.slide3.alt' },
        ],
      },
      {
        id: 'founder',
        title: 'Reece’s introduction',
        anchor: '#about',
        fields: [
          line('founder.eyebrow', 'Small label', { group: 'Story' }),
          title('founder.headline'),
          text('founder.story1', 'Opening paragraph'),
          line('properties.archive.readMore', 'Button that opens the story'),
          line('properties.archive.readLess', 'Button that closes it'),
          text('founder.story2', 'Inside “Read more”, paragraph 1'),
          text('founder.story3', 'Inside “Read more”, paragraph 2'),
          text('founder.story4', 'Closing paragraph'),
          text('founder.quote', 'Quote', { lines: true }),
          line('founder.name', 'Name', { group: 'Name card on the picture' }),
          line('founder.role', 'Role'),
          text('founder.invite', 'What Reece says when the photograph appears'),
        ],
        media: [{ slot: 'home.founder.portrait', label: 'Reece’s photograph on the name card', altKey: 'cms.home.founder.portrait.alt' }],
      },
      {
        id: 'selected',
        title: 'Selected opportunities',
        lead: 'The cards come from Opportunities: the ones marked “Featured” are shown first.',
        anchor: '#opportunities',
        link: { label: 'Choose which opportunities appear', to: '/opportunities' },
        fields: [
          line('selected.eyebrow', 'Small label'),
          title('selected.headline'),
          text('selected.lead', 'Introduction'),
          line('selected.viewAll', 'Button to all opportunities'),
          text('selected.empty', 'Text while no opportunity is published'),
          line('selected.viewOpportunity', 'Button on each opportunity'),
          line('selected.priceOnRequest', 'Shown instead of a price'),
          {
            key: 'cms.home.selected.count',
            label: 'How many opportunities to show',
            kind: 'number',
            shared: true,
            min: 3,
            max: 6,
            help: 'Between 3 and 6, as in the brief. Featured opportunities are shown first.',
          },
        ],
      },
      {
        id: 'private',
        title: 'Green Hill Private',
        anchor: '#private',
        fields: [
          line('private.eyebrow', 'Small label', { group: 'Introduction' }),
          title('private.headline'),
          text('private.lead', 'Introduction'),
          line('private.cta', 'Button'),
          line('private.journey', 'Link'),
          text('private.note', 'Small note'),
          ...grouped('The four routes', items('private.pathways', [
            ['land', 'Route 1'],
            ['hospitality', 'Route 2'],
            ['development', 'Route 3'],
            ['joint', 'Route 4'],
          ])),
        ],
        media: [{ slot: 'home.private.card', label: 'Photograph', altKey: 'cms.home.private.card.alt' }],
      },
      {
        id: 'trust',
        title: 'Why Lombok & buying',
        anchor: '#why-lombok',
        fields: [
          line('trust.eyebrow', 'Small label', { group: 'Why Lombok' }),
          title('trust.headline'),
          text('trust.lead', 'Introduction'),
          line('trust.placeLabel', 'Name of the list below', { help: 'Read aloud by screen readers.' }),
          ...grouped('The four reasons', items('trust.place', [
            ['south', 'Reason 1'],
            ['access', 'Reason 2'],
            ['lifestyle', 'Reason 3'],
            ['perspective', 'Reason 4'],
          ])),
          text('trust.buyingLead', 'Introduction', { group: 'Buying in Lombok', help: 'The headings here are edited on Content → Buying in Lombok.' }),
          line('trust.cta', 'Button'),
          text('trust.buying.ownership.body', 'Ownership & tenure'),
          text('trust.buying.dueDiligence.body', 'Due diligence'),
          text('trust.buying.zoning.body', 'Zoning & planning'),
          text('trust.buying.process.body', 'Buying process'),
        ],
        media: [{ slot: 'home.trust.photo', label: 'Photograph', altKey: 'cms.home.trust.photo.alt' }],
      },
      {
        id: 'final',
        title: 'Talk to Reece',
        anchor: '#contact',
        fields: [
          line('final.eyebrow', 'Small label', { group: 'Invitation' }),
          title('final.headline'),
          text('final.lead', 'Supporting text'),
          line('final.primaryCta', 'Main button (opens WhatsApp)'),
          line('final.secondaryCta', 'Second button (all opportunities)'),
          line('final.profileCta', 'Link to the investor enquiry'),
          ...grouped('The three steps', items('final.steps', [
            ['start', 'Step 1'],
            ['discuss', 'Step 2'],
            ['explore', 'Step 3'],
          ])),
        ],
        media: [
          { slot: 'home.final.photo', label: 'Main photograph', altKey: 'cms.home.final.photo.alt' },
          { slot: 'home.final.photo2', label: 'Second photograph', altKey: 'cms.home.final.photo2.alt' },
          { slot: 'home.final.photo3', label: 'Third photograph', altKey: 'cms.home.final.photo3.alt' },
        ],
      },
      seoSection('cms.home.seo.title', 'cms.home.seo.description', 'home.seo.image'),
    ],
  },
  {
    key: 'about',
    title: 'About / Reece',
    summary: 'Reece’s story, the place, relationships and the Green Hill way of working.',
    path: '/about',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Introduction',
        anchor: '.gh-ab-hero',
        fields: [
          line('about.page.hero.captionName', 'Name across the page'),
          line('about.page.hero.captionRole', 'Role'),
          line('about.page.hero.hello', 'Greeting'),
          title('about.page.hero.headline'),
          text('about.page.hero.lead', 'Introduction'),
          line('about.page.talk', 'Talk button'),
          line('about.page.explore', 'Explore button'),
        ],
        media: [
          { slot: 'about.hero.background', label: 'View behind Reece' },
          {
            slot: 'about.hero.portrait',
            focal: false,
            label: 'Portrait of Reece',
            help: 'A cut-out with a transparent background (PNG or WebP), standing, cropped at the legs. An ordinary photograph will not look right here.',
            altKey: 'about.page.hero.imageAlt',
          },
        ],
      },
      {
        id: 'story',
        title: 'The story',
        anchor: '.gh-ab-story',
        fields: [
          title('about.page.story.title'),
          line('about.page.story.chapters.arrival', 'Chapter 1'),
          text('about.page.story.p1', 'Chapter 1 text'),
          line('about.page.story.chapters.land', 'Chapter 2'),
          text('about.page.story.p2', 'Chapter 2 text'),
          line('about.page.story.chapters.greenhill', 'Chapter 3'),
          text('about.page.story.p3', 'Chapter 3 text'),
        ],
        media: [
          { slot: 'about.story.ride', label: 'Tall photograph, left', altKey: 'about.page.story.rideAlt' },
          { slot: 'about.place.photo', label: 'Tall photograph, right', altKey: 'about.page.place.imageAlt' },
        ],
      },
      {
        id: 'quote',
        title: 'In Reece’s words',
        anchor: '.gh-ab-quote',
        fields: [text('about.page.story.pull', 'Quote', { lines: true })],
        media: [{ slot: 'about.story.photo', label: 'Round photograph', altKey: 'about.page.story.imageAlt' }],
      },
      {
        id: 'approach',
        title: 'How Green Hill works',
        anchor: '.gh-ab-way',
        fields: [
          title('about.page.approach.title'),
          text('about.page.approach.lead', 'Introduction'),
          line('about.page.approach.items.ground.title', 'Principle 1'),
          text('about.page.approach.items.ground.body', 'Principle 1 text'),
          line('about.page.approach.items.selective.title', 'Principle 2'),
          text('about.page.approach.items.selective.body', 'Principle 2 text'),
          line('about.page.approach.items.relationship.title', 'Principle 3'),
          text('about.page.approach.items.relationship.body', 'Principle 3 text'),
          line('about.page.approach.items.longTerm.title', 'Principle 4'),
          text('about.page.approach.items.longTerm.body', 'Principle 4 text'),
        ],
        media: [
          { slot: 'about.approach.feature', label: 'Principle 1 photograph' },
          { slot: 'about.approach.selective', label: 'Principle 2 photograph' },
          { slot: 'about.approach.relationship', label: 'Principle 3 photograph' },
          { slot: 'about.approach.longTerm', label: 'Principle 4 photograph' },
        ],
      },
      {
        id: 'relations',
        title: 'Relationships',
        anchor: '.gh-ab-ties',
        fields: [
          title('about.page.relations.title'),
          text('about.page.relations.body', 'Text'),
          text('about.page.relations.doorNote', 'Note'),
          ...(
            [
              ['landowners', 'Landowners'],
              ['developers', 'Developers'],
              ['notaries', 'Notaries'],
              ['professionals', 'Local professionals'],
            ] as const
          ).flatMap(([key, name]) => [
            line(`about.page.relations.labels.${key}`, `${name}: name`),
            text(`about.page.relations.cards.${key}`, `${name}: text`),
            text(`about.page.relations.prefills.${key}`, `${name}: WhatsApp message`, {
              help: 'Pre-filled when a visitor chooses this on WhatsApp.',
              max: 300,
            }),
          ]),
        ],
      },
      {
        id: 'final',
        title: 'Closing invitation',
        anchor: '.gh-ab-end',
        fields: [title('about.page.final.title'), text('about.page.final.lead', 'Supporting text')],
      },
      seoSection('about.page.seoTitle', 'about.page.seoDescription', 'about.seo.image'),
    ],
  },
  {
    key: 'whyLombok',
    title: 'Why Lombok',
    summary: 'Why Reece chose South Lombok: place, access, pace of life and the longer view. Educational, never promises.',
    path: '/why-lombok',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Introduction',
        anchor: '.gh-lo-hero',
        lead: 'The five photographs under the headline are those of the parts below; each one leads to its part.',
        fields: [
          title('whyLombok.page.headline'),
          text('whyLombok.page.lead', 'Introduction'),
          line('whyLombok.page.explore', 'Explore button'),
          line('whyLombok.page.talk', 'Talk button'),
        ],
        media: [{ slot: 'why.hero', label: 'Main photograph', altKey: 'whyLombok.page.heroAlt' }],
      },
      {
        id: 'longer',
        title: 'The longer view',
        anchor: '#longer',
        fields: [
          line('whyLombok.page.longer.eyebrow', 'Name on its photograph'),
          title('whyLombok.page.longer.title'),
          text('whyLombok.page.longer.body', 'Text'),
          line('whyLombok.page.longer.aside', 'Words on the photograph'),
        ],
        media: [
          { slot: 'why.longer', label: 'Photograph', altKey: 'whyLombok.page.longer.imageAlt' },
          { slot: 'why.longer.second', label: 'Photograph beside it' },
        ],
      },
      {
        id: 'place',
        title: 'The place',
        anchor: '#place',
        fields: [
          line('whyLombok.page.place.eyebrow', 'Name on its photograph'),
          title('whyLombok.page.place.title'),
          text('whyLombok.page.place.body', 'Text'),
          line('whyLombok.page.place.location', 'Place name'),
        ],
        media: [{ slot: 'why.place', label: 'Photograph', altKey: 'whyLombok.page.place.imageAlt' }],
      },
      {
        id: 'access',
        title: 'Access',
        anchor: '#access',
        fields: [
          line('whyLombok.page.access.eyebrow', 'Name on its photograph'),
          title('whyLombok.page.access.title'),
          text('whyLombok.page.access.body', 'Text'),
          line('whyLombok.page.access.aside', 'Note under the text'),
        ],
        media: [{ slot: 'why.access', label: 'Photograph', altKey: 'whyLombok.page.access.imageAlt' }],
      },
      {
        id: 'pace',
        title: 'A different pace',
        anchor: '#pace',
        fields: [line('whyLombok.page.pace.eyebrow', 'Name on its photograph'), title('whyLombok.page.pace.title'), text('whyLombok.page.pace.body', 'Text')],
        media: [{ slot: 'why.pace', label: 'Photograph', altKey: 'whyLombok.page.pace.imageAlt' }],
      },
      {
        id: 'south',
        title: 'South Lombok',
        anchor: '#south',
        lead: 'Each label shows its own photograph.',
        fields: [
          line('whyLombok.page.south.eyebrow', 'Name on its photograph'),
          title('whyLombok.page.south.title'),
          text('whyLombok.page.south.body', 'Text'),
          line('whyLombok.page.south.labels.land', 'Label 1'),
          line('whyLombok.page.south.labels.coast', 'Label 2'),
          line('whyLombok.page.south.labels.lifestyle', 'Label 3'),
          line('whyLombok.page.south.labels.access', 'Label 4'),
        ],
        media: [
          { slot: 'why.south', label: 'Photograph in the main row' },
          { slot: 'why.south.land', label: 'Photograph for label 1', altKey: 'whyLombok.page.south.imageAlt' },
          { slot: 'why.south.coast', label: 'Photograph for label 2' },
          { slot: 'why.south.lifestyle', label: 'Photograph for label 3' },
          { slot: 'why.south.access', label: 'Photograph for label 4' },
        ],
      },
      {
        id: 'ground',
        title: 'From the ground',
        anchor: '#ground',
        lead: 'Reece’s portrait here is the one set in Settings, Contact details.',
        fields: [
          title('whyLombok.page.ground.title'),
          text('whyLombok.page.ground.body', 'Text'),
          text('whyLombok.page.ground.note', 'Quote'),
          line('whyLombok.page.ground.attr', 'Quote attribution'),
          line('whyLombok.page.ground.imageAlt', 'Portrait description'),
        ],
      },
      {
        id: 'final',
        title: 'Closing & disclaimer',
        anchor: '#explore',
        fields: [
          title('whyLombok.page.final.title'),
          text('whyLombok.page.final.lead', 'Supporting text'),
          line('whyLombok.page.buying', 'Link to Buying in Lombok'),
          text('whyLombok.page.disclaimer', 'Educational disclaimer', {
            required: true,
            help: 'Keep it: this page is educational, not legal, tax or investment advice.',
          }),
        ],
        media: [{ slot: 'why.final', label: 'Photograph' }],
      },
      seoSection('whyLombok.page.seoTitle', 'whyLombok.page.seoDescription', 'why.seo.image'),
    ],
  },
  {
    key: 'buying',
    title: 'Buying in Lombok',
    summary: 'Plain-English guidance on ownership, due diligence and the buying process. Educational, not legal advice.',
    path: '/buying-in-lombok',
    group: 'content',
    sections: [
      {
        id: 'intro',
        title: 'Introduction & disclaimer',
        anchor: '.gh-by-hero',
        media: [{ slot: 'buying.hero', label: 'Main photograph' }],
        fields: [
          line('trust.buyingLabel', 'Small label'),
          line('trust.pageHeadline', 'Headline'),
          text('trust.pageLead', 'Introduction'),
          text('trust.disclaimer', 'Educational disclaimer', {
            required: true,
            help: 'Keep it: this is not legal, tax or investment advice; encourage independent advice.',
          }),
        ],
      },
      {
        id: 'topics',
        title: 'Topics',
        anchor: '.gh-by-guide',
        lead: 'Each topic is a numbered card along the line on the page. Topics 5–11 only appear once you give them a title.',
        media: [
          { slot: 'buying.ownership', label: '1 · Photograph' },
          { slot: 'buying.dueDiligence', label: '2 · Photograph' },
          { slot: 'buying.zoning', label: '3 · Photograph' },
          { slot: 'buying.process', label: '4 · Photograph' },
          ...EXTRA_TOPICS.map(([id, name], i) => ({ slot: `buying.topic.${id}`, label: `${i + 5} · Photograph (${name})` })),
        ],
        fields: [
          line('trust.partLabel', 'Word before each number', { help: 'As in “Part 1”.' }),
          line('trust.buying.ownership.title', '1 · Title'),
          text('trust.buying.ownership.detail', '1 · Text'),
          line('trust.buying.dueDiligence.title', '2 · Title'),
          text('trust.buying.dueDiligence.detail', '2 · Text'),
          line('trust.buying.zoning.title', '3 · Title'),
          text('trust.buying.zoning.detail', '3 · Text'),
          line('trust.buying.process.title', '4 · Title'),
          text('trust.buying.process.detail', '4 · Text'),
          ...EXTRA_TOPICS.flatMap(([id, name], i) => [
            line(`cms.buying.topic.${id}.title`, `${i + 5} · Title (suggested: ${name})`),
            text(`cms.buying.topic.${id}.detail`, `${i + 5} · Text`),
          ]),
        ],
      },
      {
        id: 'cta',
        title: 'Closing',
        anchor: '.gh-by-end',
        media: [{ slot: 'buying.close', label: 'Photograph' }],
        fields: [
          line('trust.closeTitle', 'Headline'),
          text('trust.closeBody', 'Text'),
          line('trust.talkCta', 'Talk button'),
          line('trust.backToWhy', 'Link back to Why Lombok'),
        ],
      },
      seoSection('cms.buying.seo.title', 'cms.buying.seo.description', 'buying.seo.image'),
    ],
  },
  {
    key: 'private',
    title: 'Green Hill Private',
    summary: 'The private route for larger land, development and hospitality. Opportunities themselves are managed in Opportunities.',
    path: '/private',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Introduction',
        anchor: '.gh-pv-hero',
        fields: [
          line('private.page.eyebrow', 'Small label'),
          title('private.page.headline'),
          text('private.page.lead', 'Introduction', { required: true }),
          line('private.page.talk', 'Talk button'),
          text('private.page.whatsappMessage', 'WhatsApp message for Talk to Reece', {
            max: 300,
            help: 'Pre-filled when Talk to Reece on Green Hill Private opens WhatsApp.',
          }),
        ],
        media: [{ slot: 'private.hero', label: 'Main photograph', altKey: 'private.page.heroAlt' }],
      },
      {
        id: 'audience',
        title: 'Who it is for',
        anchor: '.gh-pv-who',
        fields: [
          title('private.page.audience.title'),
          text('private.page.audience.lead', 'Introduction'),
          line('private.page.audience.items.investors.title', 'Private investors'),
          text('private.page.audience.items.investors.body', 'Private investors text'),
          line('private.page.audience.items.developers.title', 'Developers (large land & development)'),
          text('private.page.audience.items.developers.body', 'Developers text'),
          line('private.page.audience.items.hospitality.title', 'Hospitality'),
          text('private.page.audience.items.hospitality.body', 'Hospitality text'),
          line('private.page.audience.items.groups.title', 'Investment groups'),
          text('private.page.audience.items.groups.body', 'Investment groups text'),
          line('private.page.audience.continue', 'Button'),
        ],
        media: [
          { slot: 'private.investors', label: 'Private investors: photograph' },
          { slot: 'private.developers', label: 'Developers: photograph' },
          { slot: 'private.hospitality', label: 'Hospitality: photograph' },
          { slot: 'private.groups', label: 'Investment groups: photograph' },
        ],
      },
      {
        id: 'why',
        title: 'Why private',
        anchor: '.gh-pv-why',
        fields: [
          title('private.page.why.title'),
          text('private.page.why.lead', 'Introduction'),
          line('private.page.why.points.a', 'Point 1'),
          line('private.page.why.points.b', 'Point 2'),
          line('private.page.why.points.c', 'Point 3'),
          line('private.page.why.points.d', 'Point 4'),
        ],
        media: [{ slot: 'private.why', label: 'Photograph', altKey: 'private.page.why.imageAlt' }],
      },
      {
        id: 'opps',
        title: 'Private opportunities',
        anchor: '.gh-pv-teasers',
        lead: 'Only the wording. This part of the page appears once a teaser is presented; teasers themselves come from Opportunities (private, with “Present as a teaser”).',
        fields: [
          text('private.page.opps.withTeasers', 'Text above the teasers'),
          line('private.page.opps.teasersTitle', 'Teasers: heading'),
        ],
      },
      {
        id: 'approach',
        title: 'Relationship-led process',
        anchor: '.gh-pv-way',
        fields: [
          line('private.page.approach.title', 'Heading'),
          ...(['understand', 'consider', 'explore', 'discuss'] as const).flatMap((step, i) => [
            line(`private.page.approach.steps.${step}.title`, `Step ${i + 1}`),
            text(`private.page.approach.steps.${step}.body`, `Step ${i + 1} text`),
          ]),
        ],
      },
      {
        id: 'reece',
        title: 'Start a conversation',
        anchor: '.gh-pv-talk',
        fields: [
          title('private.page.reece.title'),
          text('private.page.reece.lead', 'Text'),
          line('private.page.reece.prompts.land', 'Prompt 1'),
          line('private.page.reece.prompts.hospitality', 'Prompt 2'),
          line('private.page.reece.prompts.development', 'Prompt 3'),
          line('private.page.reece.prompts.brief', 'Prompt 4'),
        ],
      },
      {
        id: 'enquiry',
        title: 'Enquiry form',
        anchor: '.gh-pv-form',
        lead: 'The questions themselves are the same as on the Enquiry page.',
        link: { label: 'Edit the questions', to: '/content/enquire?section=form' },
        fields: [
          line('private.page.form.title', 'Form: heading'),
          text('private.page.form.lead', 'Form: introduction'),
          line('private.page.final.explore', 'Link to the public opportunities'),
        ],
      },
      seoSection('private.page.seoTitle', 'private.page.seoDescription', 'private.seo.image'),
    ],
  },
  {
    key: 'opportunities',
    title: 'Opportunities page',
    summary: 'The collection page and the shared wording on every opportunity page. Opportunities themselves are edited in Opportunities.',
    path: '/properties',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Introduction',
        anchor: '.gh-opps-hero',
        fields: [
          title('properties.archive.headline'),
          text('properties.archive.lead', 'Introduction'),
        ],
        media: [{ slot: 'opportunities.hero', label: 'Main photograph', altKey: 'cms.opportunities.hero.alt' }],
      },
      {
        id: 'collection',
        title: 'The collection',
        lead: 'Each heading appears only when there is an opportunity of that kind.',
        anchor: '#collection',
        link: { label: 'Edit the opportunities', to: '/opportunities' },
        fields: [
          line('properties.archive.shelves.land', 'Heading: land'),
          line('properties.archive.shelves.villa', 'Heading: villas'),
          line('properties.archive.shelves.development', 'Heading: development'),
          line('properties.archive.shelves.private', 'Heading: private'),
          text('properties.archive.emptyCollection', 'Text while no opportunity is published'),
          line('properties.archive.emptyCollectionCta', 'Button while no opportunity is published'),
          line('properties.archive.shelves.other', 'Heading: everything else'),
        ],
      },
      {
        id: 'finder',
        title: 'Search & cards',
        anchor: '#collection',
        lead: 'Location, Type, Land size and “nothing chosen” are shared with the homepage search.',
        link: { label: 'Edit those on the homepage', to: '/content/home?section=hero' },
        fields: [
          line('properties.archive.all', 'Everything: full name', { group: 'Kinds of opportunity' }),
          ...words('properties.archive', [
            ['allShort', 'Everything: short name'],
            ['land', 'Land'],
            ['villas', 'Villas'],
            ['development', 'Development'],
            ['private', 'Private'],
          ]),
          line('properties.exampleVilla', 'One villa'),
          ...grouped('Filters', words('properties.archive', [
            ['filters', 'Filter button'],
            ['keyword', 'Search box'],
            ['bedrooms', 'Bedrooms'],
            ['sizeMin', 'Smallest size'],
            ['sizeMax', 'Largest size'],
            ['clearAll', 'Clear button'],
          ])),
          ...grouped('Results', words('properties.archive', [
            ['opportunity', 'After the number 1'],
            ['opportunities', 'After any other number'],
            ['clear', 'Button when nothing matches'],
            ['retry', 'Try-again button'],
          ])),
          text('properties.archive.empty', 'When nothing matches'),
          text('properties.archive.unavailable', 'When the collection cannot be loaded'),
          ...grouped('On the cards', words('properties.archive', [
            ['bedroomsWord', 'After the number of bedrooms'],
            ['privateLabel', 'Private opportunity'],
            ['privateNote', 'Instead of details, when private'],
            ['sampleLabel', 'Sample opportunity'],
          ])),
        ],
      },
      {
        id: 'close',
        title: 'Closing invitation',
        anchor: '#invitation',
        lead: 'Reece’s portrait here is the one set in Settings, Contact details.',
        fields: [
          line('properties.archive.closeEyebrow', 'Small label'),
          title('properties.archive.closeHeadline'),
          text('properties.archive.closeLead', 'Text'),
          line('properties.archive.talkToReece', 'Talk button'),
          line('properties.archive.closePrivate', 'Green Hill Private button'),
        ],
      },
      {
        id: 'memo',
        title: 'On every opportunity page',
        preview: 'opportunity',
        lead: 'Shared wording around each opportunity. The opportunity’s own details come from its record in Opportunities.',
        fields: [
          line('properties.memo.whyGreenHill', 'Heading: why Green Hill likes it'),
          line('properties.memo.whyLookingAtThis', 'Heading for private opportunities'),
          line('properties.memo.developmentPotential', 'Heading: development potential'),
          text('properties.memo.conceptsNote', 'Note under development potential', {
            required: true,
            help: 'Keep it: concepts only, subject to zoning, planning and independent advice.',
          }),
          line('properties.memo.interested', 'Closing: heading'),
          text('properties.memo.interestedLead', 'Closing: text'),
          line('properties.memo.reeceRole', 'Contact card: Reece’s role'),
          line('properties.memo.sendEnquiry', 'Enquiry button'),
          line('properties.memo.requestMemorandum', 'Private: memorandum button'),
          text('properties.memo.privateInformation', 'Private: information note'),
          text('properties.memo.whatsappMessage', 'WhatsApp message', {
            max: 300,
            help: 'Pre-filled when a visitor asks about an opportunity. Keep {title} and {reference}: they are replaced with the opportunity’s title and its reference in brackets, e.g. (GH-LOM-001).',
          }),
          line('properties.memo.otherOpportunities', 'Other opportunities: heading'),
          text('properties.memo.otherLead', 'Other opportunities: text'),
          line('properties.memo.seeMore', 'Other opportunities: link'),
          line('properties.memo.exploreOther', 'Closing: second button'),
        ],
        media: [
          { slot: 'opportunities.close.photo', label: 'Closing photograph' },
        ],
      },
      {
        id: 'labels',
        title: 'Labels on opportunity pages',
        preview: 'opportunity',
        lead: 'The names of the facts and the small buttons around them.',
        fields: [
          ...grouped('Headings', words('properties.memo', [
            ['opportunityTitle', 'Description'],
            ['factsTitle', 'The facts'],
            ['nearby', 'Nearby'],
            ['film', 'Film'],
            ['documents', 'Documents'],
          ])),
          ...grouped('Names of the facts', words('properties.memo', [
            ['location', 'Location'],
            ['price', 'Price'],
            ['status', 'Status'],
            ['reference', 'Reference'],
            ['bedrooms', 'Bedrooms'],
            ['bathrooms', 'Bathrooms'],
            ['building', 'Building area'],
            ['year', 'Year'],
            ['ownership', 'Ownership'],
            ['roadAccess', 'Road access'],
            ['utilities', 'Utilities'],
            ['developer', 'Developer / landowner'],
          ])),
          ...grouped('Status and price', words('properties.archive', [
            ['statusAvailable', 'Available'],
            ['statusReserved', 'Reserved'],
            ['statusSold', 'Sold'],
          ])),
          line('properties.memo.priceFrom', 'Starting price'),
          line('properties.memo.priceRange', 'Price range', { help: 'Keep {from} and {to}.' }),
          line('properties.memo.sizeRange', 'Land size range in the search', { help: 'Keep {from} and {to}.' }),
          line('properties.memo.priceApprox', 'Converted price'),
          ...grouped('Sentences written from the facts', words('properties.memo', [
            ['factualLand', 'Land'],
            ['factualTyped', 'Other kinds'],
            ['factualPlace', 'Only the place is known'],
          ])),
          ...grouped('Buttons', words('properties.memo', [
            ['backToCollection', 'Back to the collection'],
            ['viewAllPhotos', 'All photographs'],
            ['openMap', 'Map'],
            ['brochure', 'Brochure'],
            ['masterplan', 'Masterplan'],
            ['shareOpportunity', 'Share'],
          ])),
          line('properties.archive.copied', 'After sharing'),
          line('properties.memo.privateOpportunity', 'Label: private opportunity'),
          line('properties.memo.speakWith', 'Above Reece’s name'),
          ...grouped('When an opportunity cannot be shown', [
            line('properties.notFound', 'Not found: heading'),
            text('properties.memo.notFoundLead', 'Not found: text'),
            line('properties.memo.exploreAll', 'Not found: button'),
            line('properties.memo.unavailableTitle', 'Temporarily unavailable: heading'),
          ]),
        ],
      },
      seoSection('cms.opportunities.seo.title', 'cms.opportunities.seo.description', 'opportunities.seo.image'),
    ],
  },
  {
    key: 'notes',
    title: 'Notes page',
    summary: 'The Notes (journal) page around the notes. The notes themselves are written in Notes.',
    path: '/intelligence',
    group: 'content',
    sections: [
      {
        id: 'hero',
        title: 'Introduction',
        anchor: '.gh-nt-hero',
        fields: [title('notes.page.headline'), text('notes.page.lead', 'Introduction')],
        media: [{ slot: 'notes.hero.background', label: 'Main photograph' }],
      },
      {
        id: 'featured',
        title: 'Lead note',
        lead: 'The note marked “Lead note” stands here. The heading, text and photograph below only show while no note is published.',
        anchor: '.gh-nt-lead',
        fields: [
          line('notes.page.readNote', 'Read button'),
          title('notes.page.featuredEmptyTitle', 'Heading while no note is published'),
          text('notes.page.featuredEmptyBody', 'Text while no note is published'),
        ],
        media: [{ slot: 'notes.journal.photo', label: 'Photograph while no note is published', altKey: 'notes.page.journalImageAlt' }],
      },
      {
        id: 'latest',
        title: 'The notes along the vine',
        anchor: '.gh-nt-list',
        fields: [title('notes.page.latestTitle'), text('notes.page.latestLead', 'Text')],
      },
      {
        id: 'themes',
        title: 'What the notes will cover',
        lead: 'Takes the place of the list while there are no notes to put in it.',
        anchor: '.gh-nt-list',
        fields: [
          title('notes.page.themesTitle'),
          text('notes.page.emptyBody', 'Text'),
          ...items(
            'notes.page.themes',
            [
              ['land', 'Theme 1'],
              ['lombok', 'Theme 2'],
              ['buying', 'Theme 3'],
              ['perspective', 'Theme 4'],
            ],
            'label',
          ),
        ],
        media: [
          { slot: 'notes.theme.land', label: 'Theme 1: photograph' },
          { slot: 'notes.theme.lombok', label: 'Theme 2: photograph' },
          { slot: 'notes.theme.buying', label: 'Theme 3: photograph' },
          { slot: 'notes.theme.perspective', label: 'Theme 4: photograph' },
        ],
      },
      {
        id: 'perspective',
        title: 'Green Hill perspective & links',
        anchor: '.gh-nt-view',
        fields: [
          title('notes.page.perspectiveTitle'),
          text('notes.page.perspectiveBody', 'Text'),
          line('notes.page.topicsTitle', 'Links: heading'),
          ...items(
            'notes.page.topics',
            [
              ['lombok', 'Link 1'],
              ['buying', 'Link 2'],
              ['private', 'Link 3'],
              ['opportunities', 'Link 4'],
              ['about', 'Link 5'],
            ],
            'label',
          ),
        ],
      },
      {
        id: 'final',
        title: 'Closing & end of each note',
        anchor: '.gh-nt-close',
        fields: [
          title('notes.page.finalTitle', 'Closing: heading'),
          text('notes.page.finalLead', 'Closing: text'),
          line('notes.page.talkCta', 'Talk button'),
          line('notes.page.exploreCta', 'Explore link'),
        ],
        media: [{ slot: 'notes.close', label: 'Closing photograph' }],
      },
      {
        id: 'article',
        title: 'On every note',
        preview: 'note',
        lead: 'The words around a note. The note itself is written in Notes.',
        link: { label: 'Write or edit notes', to: '/notes' },
        fields: [
          ...grouped('Around the note', words('notes.page', [
            ['backToNotes', 'Back button'],
            ['inThisNote', 'List of parts'],
            ['writtenBy', 'Author'],
            ['publishedOn', 'Date'],
            ['topicLabel', 'Topic'],
            ['readingTime', 'Reading time'],
            ['minutes', 'Number of minutes'],
            ['sampleNote', 'Mark on a sample note'],
            ['copyLink', 'Copy the link'],
            ['linkCopied', 'After copying'],
          ])),
          title('notes.page.relatedTitle', 'Related notes: heading'),
          title('notes.page.articleEndTitle', 'End of each note: heading'),
          ...grouped('Names of the topics', words('notes.page.topicNames', [
            ['lombok', 'Lombok'],
            ['land', 'Land'],
            ['buying', 'Buying'],
            ['development', 'Development'],
            ['hospitality', 'Hospitality'],
            ['perspective', 'Perspective'],
          ])),
          ...grouped('When a note cannot be found', [
            line('notes.page.notFoundTitle', 'Heading'),
            text('notes.page.notFoundLead', 'Text'),
          ]),
        ],
      },
      seoSection('notes.page.seoTitle', 'notes.page.seoDescription', 'notes.seo.image'),
    ],
  },
  {
    key: 'enquire',
    title: 'Enquiry page',
    summary: 'The investor enquiry page and its form. Every question stays, so each enquiry arrives complete; its wording is yours.',
    path: '/enquire',
    group: 'content',
    sections: [
      {
        id: 'standard',
        title: 'Investor enquiry',
        anchor: '.gh-en__side',
        fields: [
          line('enquiry.page.eyebrow', 'Small label'),
          title('enquiry.page.title'),
          text('enquiry.page.lead', 'Introduction'),
        ],
        media: [{ slot: 'enquiry.photo', label: 'Photograph behind Reece' }],
      },
      {
        id: 'private',
        title: 'When it starts from an opportunity',
        lead: 'Takes the place of the introduction when a visitor arrives from an opportunity.',
        fields: [
          title('enquiry.page.opportunityTitle', 'Opportunity: heading'),
          text('enquiry.page.opportunityLead', 'Opportunity: introduction'),
          line('enquiry.page.privateEyebrow', 'Private: small label'),
          title('enquiry.page.privateTitle', 'Private: heading'),
          text('enquiry.page.privateLead', 'Private: introduction'),
          text('enquiry.form.briefingDraft', 'Opportunity: message written for the visitor', { max: 400 }),
          text('enquiry.form.privateBriefingDraft', 'Private: message written for the visitor', { max: 400 }),
          line('enquiry.form.about', 'Form: label above the opportunity'),
          line('enquiry.form.messageHint', 'Form: note under that message'),
        ],
      },
      {
        id: 'direct',
        title: 'WhatsApp line',
        anchor: '.gh-en__side',
        fields: [line('enquiry.page.direct', 'Text'), line('enquiry.page.directLink', 'Button')],
      },
      {
        id: 'form',
        title: 'Questions on the form',
        anchor: '.gh-en__form',
        lead: 'Used here and on Green Hill Private.',
        fields: [
          line('enquiry.form.aboutYou', 'Heading', { group: 'About the visitor' }),
          ...(
            [
              ['name', 'Name'],
              ['country', 'Country'],
              ['email', 'Email'],
              ['whatsapp', 'WhatsApp'],
              ['company', 'Company (Private)'],
            ] as const
          ).flatMap(([key, name]) => [line(`enquiry.form.${key}`, name), line(`enquiry.form.${key}Placeholder`, `${name}: example in the box`)]),
          line('enquiry.form.yourPlan', 'Heading', { group: 'Their plan' }),
          ...words('enquiry.form', [
            ['budget', 'Budget'],
            ['capital', 'Capital (Private)'],
            ['objective', 'Objective'],
            ['investorType', 'Investor type (Private)'],
            ['timeframe', 'Timeframe'],
            ['choose', 'Nothing chosen yet'],
            ['interests', 'Interests'],
            ['privateInterests', 'Interests (Private)'],
          ]),
          line('enquiry.form.message', 'Message', { group: 'Message & sending' }),
          text('enquiry.form.messagePlaceholder', 'Message: example in the box'),
          text('enquiry.form.privateMessagePlaceholder', 'Message: example in the box (Private)'),
          line('enquiry.form.submit', 'Send button'),
          line('enquiry.form.submitPrivate', 'Send button (Private)'),
          text('enquiry.form.privacy', 'Privacy note', { required: true }),
          text('enquiry.form.sentWhatsapp', 'Thank you, WhatsApp opens'),
          text('enquiry.form.sentEmail', 'Thank you, email opens'),
          ...grouped('When something is missing', words('enquiry.form.errors', [
            ['name', 'No name'],
            ['contact', 'No email or WhatsApp'],
            ['email', 'Email is not right'],
          ])),
        ],
      },
      {
        id: 'answers',
        title: 'Answers to choose from',
        anchor: '.gh-en__form',
        lead: 'Change the words of an answer, such as a budget. Enquiries reach Reece with the English words, whatever language the visitor used.',
        fields: [
          ...answers('Budget', 'budget', ['under50k', '50to100k', '100to250k', '250to500k', '500kto1m', 'over1m']),
          ...answers('Main objective', 'objective', ['capitalGrowth', 'rentalIncome', 'development', 'lifestyle', 'combination']),
          ...answers('Timeframe', 'timeframe', ['within3m', '3to6m', '6to12m', 'over12m', 'exploring']),
          ...answers('Interests', 'interests', ['land', 'villa', 'offPlan', 'rentalInvestment', 'landBanking', 'development', 'lifestyle', 'notSure']),
          ...answers('Private: capital', 'capital', ['100to250k', '250to500k', '500kto1m', '1to5m', '5to10m', 'over10m']),
          ...answers('Private: investor type', 'investorType', ['private', 'developer', 'familyOffice', 'group', 'hospitality', 'other']),
          ...answers('Private: interests', 'privateInterests', ['landBanking', 'development', 'hospitality', 'residential', 'jv', 'other']),
        ],
      },
      seoSection('enquiry.page.seoTitle', 'enquiry.page.seoDescription', 'enquiry.seo.image'),
    ],
  },
  {
    key: 'site',
    title: 'Menu, footer & contact',
    summary: 'The menu, the footer, the contact panel and the “page not found” page: what every page shares.',
    path: '',
    group: 'settings',
    sections: [
      {
        id: 'contact',
        title: 'Contact details',
        lead: 'Used by every “Talk to Reece” button, the footer and the contact panel.',
        fields: [
          { key: 'cms.site.contact.name', label: 'Contact name', kind: 'line', shared: true, required: true, max: 80 },
          { key: 'cms.site.contact.email', label: 'Business email', kind: 'email', shared: true, required: true },
          {
            key: 'cms.site.contact.whatsapp',
            label: 'WhatsApp number',
            kind: 'phone',
            shared: true,
            required: true,
            help: 'With country code, e.g. +44 7810 062383.',
          },
          { key: 'cms.site.contact.instagram', label: 'Instagram link', kind: 'url', shared: true, help: 'e.g. https://www.instagram.com/greenhilllombok/' },
          text('cms.site.whatsapp.message', 'WhatsApp opening message', {
            help: 'Pre-filled for general WhatsApp buttons in the footer and on interior pages. The homepage hero and each opportunity use their own message.',
            max: 300,
          }),
        ],
        media: [
          {
            slot: 'site.reece.portrait',
            label: 'Reece’s portrait in contact sections',
            help: 'Used on Why Lombok, the Opportunities page and every opportunity page.',
          },
          { slot: 'site.reece.face', label: 'Reece’s small portrait', help: 'Beside Reece’s words on the homepage and in the menu on phones.' },
        ],
      },
      {
        id: 'menu',
        title: 'Menu',
        anchor: '.gh-nav',
        lead: 'These names are also used for the links in the footer. Where each one leads stays fixed.',
        fields: [
          ...(
            [
              ['opportunities', 'Opportunities'],
              ['whyLombok', 'Why Lombok'],
              ['buying', 'Buying in Lombok'],
              ['notes', 'Notes'],
              ['private', 'Green Hill Private'],
              ['about', 'About'],
            ] as const
          ).map(([key, name]) => line(`navigation.${key}`, name, { required: true, max: 40, ...(key === 'opportunities' ? { group: 'Names in the menu' } : {}) })),
          line('navigation.speakWithUs', 'Talk button', { required: true, max: 40 }),
          ...grouped('Lines under Why Lombok', words('navigation.descriptions', [
            ['whyLombok', 'Why Lombok'],
            ['buying', 'Buying in Lombok'],
            ['notes', 'Notes'],
          ])),
          ...grouped('Language & currency', words('common', [
            ['language', 'Language'],
            ['currency', 'Currency'],
          ])),
        ],
        media: [
          { slot: 'site.nav.whyLombok', label: 'Why Lombok: picture in the menu' },
          { slot: 'site.nav.buying', label: 'Buying in Lombok: picture in the menu' },
          { slot: 'site.nav.notes', label: 'Notes: picture in the menu' },
        ],
      },
      {
        id: 'footer',
        title: 'Footer',
        anchor: '.gh-footer',
        fields: [
          text('footer.tagline', 'Short description', { group: 'Green Hill' }),
          line('footer.brandLine', 'Brand line'),
          line('footer.badge', 'Badge'),
          line('footer.location', 'Location'),
          line('footer.rights', 'Copyright line'),
          line('footer.slogan', 'Closing line'),
          line('footer.locationShort', 'Short location'),
          ...grouped('Columns of links', words('footer', [
            ['explore', 'Column 1: heading'],
            ['approach', 'Column 2: heading'],
            ['landOpportunities', 'Column 2: land'],
            ['villaOpportunities', 'Column 2: villas'],
            ['developmentPlots', 'Column 2: development'],
            ['buyingInLombok', 'Columns 2 and 3: buying'],
            ['guide', 'Column 3: heading'],
            ['contactHeading', 'Contact: heading'],
            ['exploreOpportunities', 'Contact: link to opportunities'],
          ])),
          line('footer.cardChip', 'Photograph badge', { group: 'Photograph & map' }),
          line('footer.cardTalk', 'Left button'),
          line('footer.cardExplore', 'Right button'),
          line('footer.mapLabel', 'Name on the map'),
          line('footer.mapOpen', 'Map button'),
          {
            key: 'cms.site.map.place',
            label: 'Place on the map',
            kind: 'place',
            shared: true,
            help: 'Latitude and longitude. In Google Maps, right-click the place and click the numbers to copy them.',
          },
          line('footer.trustOnGroundTitle', 'Promise 1', { group: 'The three promises' }),
          text('footer.trustOnGroundBody', 'Promise 1: text'),
          line('footer.trustCuratedTitle', 'Promise 2'),
          text('footer.trustCuratedBody', 'Promise 2: text'),
          line('footer.trustTalkTitle', 'Promise 3'),
          text('footer.trustTalkBody', 'Promise 3: text'),
        ],
        media: [{ slot: 'site.footer.photo', label: 'Footer photograph', altKey: 'cms.site.footer.photo.alt' }],
      },
      {
        id: 'panel',
        title: 'Contact panel',
        anchor: '.gh-contact-dock',
        lead: 'The panel that slides up from the bottom of every page.',
        fields: words('footer', [
          ['floatContact', 'Button that opens it'],
          ['dockClose', 'Button that closes it'],
          ['dockBrandNote', 'Line under Green Hill'],
          ['dockEmailLabel', 'Email'],
          ['dockTalkLabel', 'Talk'],
          ['dockTalkMeta', 'Line under Talk'],
          ['whatsapp', 'WhatsApp'],
        ]),
      },
      {
        id: 'lists',
        title: 'Long lists',
        preview: 'missing',
        lead: 'The buttons under a list that runs over more than one page.',
        fields: [
          line('common.pager.previous', 'Back one page'),
          line('common.pager.next', 'On to the next page'),
          line('properties.archive.viewAll', 'See a whole kind of opportunity, followed by how many'),
          line('common.pager.range', 'Which ones are shown', { help: 'Keep {from}, {to} and {total}: the numbers appear there.' }),
          line('common.pager.position', 'Where you are, on phones', { help: 'Keep {page} and {pages}: the numbers appear there.' }),
        ],
      },
      {
        id: 'missing',
        title: 'Page not found',
        anchor: '.gh-lost',
        preview: 'missing',
        lead: 'What someone sees after following a link that no longer exists.',
        fields: [
          title('common.notFound.title'),
          text('common.notFound.message', 'Text'),
          line('common.notFound.returnHome', 'Button'),
        ],
      },
    ],
  },
  {
    key: 'seo',
    title: 'Search & sharing defaults',
    summary: 'The site-wide title, description and sharing image used where a page has none of its own.',
    path: null,
    group: 'settings',
    sections: [
      {
        id: 'defaults',
        title: 'Defaults',
        lead: 'Each page and opportunity can override these. Search engines that do not run scripts read the built-in title until the site is rebuilt.',
        fields: [
          line('cms.seo.default.title', 'Site title', { max: 90 }),
          text('cms.seo.default.description', 'Site description', { max: 300 }),
        ],
        media: [{ slot: 'seo.default.image', focal: false, label: 'Default sharing image' }],
      },
    ],
  },
];

export function pageDef(key: string): PageDef | undefined {
  return PAGES.find((page) => page.key === key);
}

export function allFields(page: PageDef): FieldDef[] {
  return page.sections.flatMap((section) => section.fields);
}

export function allMedia(page: PageDef): MediaDef[] {
  return page.sections.flatMap((section) => section.media ?? []);
}

export const BUYING_EXTRA_TOPICS = EXTRA_TOPICS.map(([id]) => id);
