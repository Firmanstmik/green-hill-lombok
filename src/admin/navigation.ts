/**
 * Green Hill Admin navigation: one source for the sidebar, the collapsed rail,
 * the phone's bottom bar and the drawer. Ordered by how often Reece needs it:
 * people first, then what is for sale, then the words on the website.
 * A group without items is a plain link.
 */
export type GroupId = 'enquiries' | 'opportunities' | 'private' | 'notes' | 'content' | 'settings';

export type NavItem = {
  id: string;
  label: string;
  /** Path under /:lang/admin. */
  to: string;
  current: (section: string) => boolean;
};

export type NavGroupDef = {
  id: GroupId;
  label: string;
  /** Where the link (or the group's icon in the collapsed sidebar) leads. */
  to: string;
  items: NavItem[];
};

const page = (id: string, label: string, to: string): NavItem => ({ id, label, to, current: (section) => section === to });

export const NAV_GROUPS: NavGroupDef[] = [
  { id: 'enquiries', label: 'Enquiries', to: '/enquiries', items: [] },
  { id: 'opportunities', label: 'Opportunities', to: '/opportunities', items: [] },
  { id: 'private', label: 'Green Hill Private', to: '/private', items: [] },
  { id: 'notes', label: 'Notes', to: '/notes', items: [] },
  {
    id: 'content',
    label: 'Website pages',
    to: '/content',
    items: [
      page('pages', 'All pages', '/content'),
      page('home', 'Homepage', '/content/home'),
      page('about', 'About Reece', '/content/about'),
      page('whyLombok', 'Why Lombok', '/content/whyLombok'),
      page('buying', 'Buying in Lombok', '/content/buying'),
      page('private-page', 'Private page', '/content/private'),
      page('opportunities-page', 'Opportunities page', '/content/opportunities'),
      page('notes-page', 'Notes page', '/content/notes'),
      page('enquire', 'Enquiry page', '/content/enquire'),
      page('footer', 'Menu & footer', '/content/footer'),
    ],
  },
  {
    id: 'settings',
    label: 'Settings',
    to: '/settings',
    items: [],
  },
];

/** "/en/admin/content/home" -> "/content/home"; the overview is "/". */
export function adminSection(pathname: string): string {
  return pathname.replace(/^\/[a-z]{2}\/admin/, '').replace(/\/$/, '') || '/';
}

/** The group the current page belongs to (it opens automatically). */
export function activeGroup(section: string): GroupId | null {
  if (section.startsWith('/users')) return 'settings';
  return NAV_GROUPS.find((group) => section === `/${group.id}` || section.startsWith(`/${group.id}/`))?.id ?? null;
}

/** The entry inside an open group that marks the current page. */
export function currentItem(section: string): string | null {
  for (const group of NAV_GROUPS) {
    const hit = group.items.find((item) => item.current(section));
    if (hit) return hit.id;
  }
  return null;
}

/** An editor has its own bar at the bottom of the phone; the navigation bar steps aside. */
export function isEditor(section: string): boolean {
  return /^\/(opportunities|notes|content)\/.+/.test(section) || section === '/settings/site' || section === '/settings/seo';
}

// ---- UI preferences (never auth): open groups and the collapsed rail ----

const PREFS_KEY = 'gh-admin-nav';

export type NavPrefs = { groups: Partial<Record<GroupId, boolean>>; collapsed: boolean };

export function readNavPrefs(): NavPrefs {
  try {
    const raw = JSON.parse(localStorage.getItem(PREFS_KEY) ?? 'null') as Partial<NavPrefs> | null;
    const groups: NavPrefs['groups'] = {};
    for (const group of NAV_GROUPS) {
      const value = raw?.groups?.[group.id];
      if (typeof value === 'boolean') groups[group.id] = value;
    }
    return { groups, collapsed: raw?.collapsed === true };
  } catch {
    return { groups: {}, collapsed: false };
  }
}

export function writeNavPrefs(prefs: NavPrefs) {
  try {
    localStorage.setItem(PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // Private windows may refuse storage; the sidebar simply won't remember.
  }
}
