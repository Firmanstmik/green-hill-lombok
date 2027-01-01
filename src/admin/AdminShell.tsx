import { useCallback, useEffect, useRef, useState } from 'react';
import * as Tooltip from '@radix-ui/react-tooltip';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowUpRight,
  ChevronDown,
  KeyRound,
  LogOut,
  X,
} from './ui/icons';
import { GhIconGlobe, GhIconHills, GhIconPlot } from '@/components/brand/GhIcons';
import type { IconProps } from '@/components/brand/GhIconMark';
import { GhIconDials, GhIconEnquiry, GhIconKey, GhIconMenu, GhIconPage, GhIconPanel, GhIconPen, GhIconPerson } from './ui/AdminIcons';
import logoSidebar from '@/assets/greenhill/hero/green-hill-logo-solid-hd.webp';
import logoSolid from '@/assets/greenhill/hero/green-hill-logo-solid-112.webp';
import { useAdminSession } from './AdminSession';
import { useEnquiries } from './data/queries';
import {
  NAV_GROUPS,
  activeGroup,
  adminSection,
  currentItem,
  isEditor,
  readNavPrefs,
  writeNavPrefs,
  type GroupId,
  type NavPrefs,
} from './navigation';
import { useAdminPath } from './paths';
import { PageCurtain } from '@/components/pageturn/PageCurtain';
import { ADMIN_TURN, useAdminTurn } from './adminTurn';
import { ActionMenu } from './ui/overlays';
import { Tip } from './ui/Tip';
import { displayName, initials, useSelf } from './users/usersApi';

type RoomIcon = (props: IconProps) => JSX.Element;

const GROUP_ICONS: Record<GroupId, RoomIcon> = {
  enquiries: GhIconEnquiry,
  opportunities: GhIconPlot,
  private: GhIconKey,
  notes: GhIconPen,
  content: GhIconPage,
  settings: GhIconDials,
};

/** Within thumb reach on a phone: what Reece opens most. Everything else is under Menu. */
const PHONE_BAR: { id: GroupId | 'overview'; label: string; to: string; icon: RoomIcon }[] = [
  { id: 'overview', label: 'Overview', to: '', icon: GhIconHills },
  { id: 'enquiries', label: 'Enquiries', to: '/enquiries', icon: GhIconEnquiry },
  { id: 'opportunities', label: 'Opportunities', to: '/opportunities', icon: GhIconPlot },
  { id: 'notes', label: 'Notes', to: '/notes', icon: GhIconPen },
];

function useFocusOnNavigate(targetRef: React.RefObject<HTMLElement>) {
  const { pathname, state } = useLocation();
  /** A new record got its own address while it is being written: the cursor stays where it is. */
  const sameEditor = Boolean((state as { editorKey?: string } | null)?.editorKey);
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    if (sameEditor) return;
    // Move focus to the new page for keyboard and screen reader users.
    const heading = targetRef.current?.querySelector<HTMLElement>('h1');
    if (heading) {
      heading.setAttribute('tabindex', '-1');
      heading.focus({ preventScroll: true });
    } else {
      targetRef.current?.focus({ preventScroll: true });
    }
    window.scrollTo({ top: 0 });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, targetRef]);
}

function useDesktop() {
  const query = '(min-width: 1024px)';
  const [desktop, setDesktop] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setDesktop(media.matches);
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  return desktop;
}

export function AdminShell() {
  const { admin, site } = useAdminPath();
  const navigate = useNavigate();
  const shown = useLocation();
  const turn = useAdminTurn();
  // The menu answers at once; the page follows when it is ready.
  const pathname = turn.going || shown.pathname;
  const { search } = shown;
  const { email, isLocalPreview, signOut } = useAdminSession();
  const self = useSelf();
  const desktop = useDesktop();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [prefs, setPrefs] = useState<NavPrefs>(readNavPrefs);
  const mainRef = useRef<HTMLElement>(null);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const enquiries = useEnquiries();

  useFocusOnNavigate(mainRef);

  const section = adminSection(pathname);
  const group = activeGroup(section);
  const current = currentItem(section);
  const collapsed = desktop && prefs.collapsed;

  const updatePrefs = useCallback((next: (prev: NavPrefs) => NavPrefs) => {
    setPrefs((prev) => {
      const value = next(prev);
      writeNavPrefs(value);
      return value;
    });
  }, []);

  // The group of the page you are on opens by itself (not remembered); only
  // groups you open or close yourself are remembered. Arriving on a page
  // reopens its group even if you had closed it earlier.
  useEffect(() => {
    if (!group) return;
    updatePrefs((prev) => {
      if (prev.groups[group] !== false) return prev;
      const groups = { ...prev.groups };
      delete groups[group];
      return { ...prev, groups };
    });
  }, [group, updatePrefs]);
  const isOpen = (id: GroupId) => prefs.groups[id] ?? id === group;

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname, search]);

  useEffect(() => {
    if (!drawerOpen) return;
    document.querySelector<HTMLElement>('#gha-sidebar .gha-drawer-close')?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setDrawerOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKey);
    };
  }, [drawerOpen]);

  const newEnquiries = (enquiries.data ?? []).filter((item) => item.status === 'new').length;

  const who = self ? displayName(self) : email ?? (isLocalPreview ? 'Local preview' : 'Admin');
  const monogram = self ? initials(self) : email ? initials({ fullName: '', email }) : 'GH';
  const changePasswordHref = site('/auth/update-password');

  const accountEntries = [
    { kind: 'label' as const, label: email ?? 'Local preview' },
    { kind: 'item' as const, label: 'Your account', icon: <GhIconPerson size={20} />, onSelect: () => navigate(admin('/settings/account')) },
    ...(isLocalPreview
      ? []
      : [{ kind: 'item' as const, label: 'Change password', icon: <KeyRound size={16} aria-hidden />, onSelect: () => navigate(changePasswordHref) }]),
    { kind: 'separator' as const },
    { kind: 'item' as const, label: 'Sign out', icon: <LogOut size={16} aria-hidden />, onSelect: () => void signOut() },
  ];

  const toggleGroup = (id: GroupId) =>
    updatePrefs((prev) => ({ ...prev, groups: { ...prev.groups, [id]: !(prev.groups[id] ?? id === group) } }));

  return (
    <Tooltip.Provider delayDuration={140} skipDelayDuration={400}>
    <div className="gh-admin">
      <a className="gha-skip" href="#gha-main">
        Skip to content
      </a>
      <div className="gha-shell" data-collapsed={collapsed}>
        <div className="gha-scrim" data-open={drawerOpen} onClick={() => setDrawerOpen(false)} aria-hidden />

        <aside className="gha-sidebar" data-open={drawerOpen} aria-label="Admin navigation" id="gha-sidebar">
          <div className="gha-sidebar__head">
            <Link className="gha-brand" to={admin()} aria-label="Green Hill Admin: overview">
              <img className="gha-brand__logo" src={logoSidebar} alt="" width={1561} height={420} />
            </Link>
            {desktop ? (
              <Tip label={collapsed ? 'Open the menu' : 'Close the menu'}>
                <button
                  type="button"
                  className="gha-rail-toggle"
                  onClick={() => updatePrefs((prev) => ({ ...prev, collapsed: !prev.collapsed }))}
                  aria-label={collapsed ? 'Expand the sidebar' : 'Collapse the sidebar'}
                  aria-expanded={!collapsed}
                >
                  <GhIconPanel size={25} open={!collapsed} />
                </button>
              </Tip>
            ) : (
              <button type="button" className="gha-drawer-close" onClick={() => setDrawerOpen(false)} aria-label="Close navigation">
                <X size={20} aria-hidden />
              </button>
            )}
          </div>

          <nav className="gha-nav" aria-label="Sections">
            <Tip label={collapsed ? 'Overview' : undefined}>
              <Link
                className="gha-nav__link gha-nav__top"
                to={admin()}
                aria-current={section === '/' ? 'page' : undefined}
              >
                <GhIconHills size={25} />
                <span className="gha-nav__text">Overview</span>
              </Link>
            </Tip>

            {NAV_GROUPS.map((navGroup) => {
              const Icon = GROUP_ICONS[navGroup.id];
              const open = isOpen(navGroup.id);
              const here = group === navGroup.id;
              const fresh = navGroup.id === 'enquiries' ? newEnquiries : 0;
              if (collapsed || navGroup.items.length === 0) {
                return (
                  <Tip key={navGroup.id} label={collapsed ? (fresh > 0 ? `${navGroup.label}, ${fresh} new` : navGroup.label) : undefined}>
                    <Link
                        className="gha-nav__link gha-nav__top"
                      to={admin(navGroup.to)}
                      aria-current={here ? 'page' : undefined}
                    >
                      <Icon size={25} />
                      <span className="gha-nav__text">{navGroup.label}</span>
                      {fresh > 0 ? (
                        <span className={collapsed ? 'gha-nav__dot' : 'gha-nav__count gha-nav__count--alert'} aria-label={`${fresh} new`}>
                          {collapsed ? null : fresh}
                        </span>
                      ) : null}
                    </Link>
                  </Tip>
                );
              }
              return (
                <div className="gha-nav__group" key={navGroup.id} data-here={here || undefined}>
                  <button
                    type="button"
                    className="gha-nav__toggle"
                    aria-expanded={open}
                    aria-controls={`gha-nav-${navGroup.id}`}
                    onClick={() => toggleGroup(navGroup.id)}
                  >
                    <Icon size={25} />
                    <span className="gha-nav__text">{navGroup.label}</span>
                    <ChevronDown size={16} className="gha-nav__chevron" aria-hidden />
                  </button>
                  <div className="gha-nav__panel" id={`gha-nav-${navGroup.id}`} data-open={open} {...(open ? {} : { inert: '' })}>
                    <div className="gha-nav__sub">
                      {navGroup.items.map((item) => (
                        <Link
                          key={item.id}
                          className="gha-nav__link"
                          to={admin(item.to)}
                          aria-current={current === item.id ? 'page' : undefined}
                        >
                          <span className="gha-nav__text">{item.label}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })}
          </nav>

          <div className="gha-sidebar__foot">
            <Tip label={collapsed ? 'View the website' : undefined}>
              <a
                className="gha-nav__link gha-nav__top"
                href={site('/')}
                target="_blank"
                rel="noreferrer"
              >
                <GhIconGlobe size={25} />
                <span className="gha-nav__text">View the website</span>
                <span className="gha-sr-only">(opens in a new tab)</span>
              </a>
            </Tip>
            {desktop ? (
              <ActionMenu
                label="Account menu"
                entries={accountEntries}
                trigger={
                  <Tip label={collapsed ? who : undefined}>
                    <button type="button" className="gha-account">
                      <span className="gha-avatar" aria-hidden>
                        {monogram}
                      </span>
                      <span className="gha-account__text">
                        <span className="gha-account__name">{who}</span>
                        <span className="gha-account__role">{self?.fullName && email ? email : 'Admin'}</span>
                      </span>
                    </button>
                  </Tip>
                }
              />
            ) : (
              <div className="gha-drawer-account">
                <div className="gha-account gha-account--static">
                  <span className="gha-avatar" aria-hidden>
                    {monogram}
                  </span>
                  <span className="gha-account__text">
                    <span className="gha-account__name">{who}</span>
                    <span className="gha-account__role">{self?.fullName && email ? email : 'Admin'}</span>
                  </span>
                </div>
                <Link className="gha-nav__link" to={admin('/settings/account')}>
                  <GhIconPerson size={20} />
                  <span className="gha-nav__text">Your account</span>
                </Link>
                {!isLocalPreview ? (
                  <Link className="gha-nav__link" to={changePasswordHref}>
                    <KeyRound size={17} aria-hidden />
                    <span className="gha-nav__text">Change password</span>
                  </Link>
                ) : null}
                <button type="button" className="gha-nav__link gha-nav__button" onClick={() => void signOut()}>
                  <LogOut size={17} aria-hidden />
                  <span className="gha-nav__text">Sign out</span>
                </button>
              </div>
            )}
          </div>
        </aside>

        <div className="gha-main">
          <header className="gha-topbar">
            <button
              ref={menuButtonRef}
              type="button"
              className="gha-btn gha-btn--ghost gha-btn--icon gha-topbar__menu"
              aria-label="Open navigation"
              aria-expanded={drawerOpen}
              aria-controls="gha-sidebar"
              onClick={() => setDrawerOpen(true)}
            >
              <GhIconMenu size={24} />
            </button>
            <Link className="gha-topbar__brand" to={admin()} aria-label="Green Hill Admin: overview">
              <img src={logoSolid} alt="" width={96} height={26} />
            </Link>
            <span className="gha-topbar__spacer" />
            <a className="gha-btn gha-btn--ghost gha-btn--sm gha-topbar__site" href={site('/')} target="_blank" rel="noreferrer">
              <span className="gha-topbar__site-label">Website</span>
              <ArrowUpRight size={15} aria-hidden />
              <span className="gha-sr-only">(opens in a new tab)</span>
            </a>
            {!desktop ? (
              <ActionMenu
                label="Account menu"
                entries={accountEntries}
                trigger={
                  <button type="button" className="gha-avatar gha-avatar--button">
                    {monogram}
                  </button>
                }
              />
            ) : null}
          </header>

          {isLocalPreview ? (
            <div className="gha-banner" role="note">
              <span>
                <strong>Local preview.</strong> No Green Hill database is connected, so records are kept in this
                browser only and nothing is published. Development builds only.
              </span>
            </div>
          ) : null}

          <main id="gha-main" ref={mainRef} className="gha-content" tabIndex={-1}>
            <Outlet />
          </main>
          <PageCurtain inside phase={turn.phase} timing={ADMIN_TURN} label="Opening the page" />

          {!isEditor(section) ? (
            <nav className="gha-phonebar" aria-label="Main sections">
              {PHONE_BAR.map(({ id, label, to, icon: Icon }) => (
                <Link key={id} to={admin(to)} aria-current={(group ?? 'overview') === id ? 'page' : undefined}>
                  <span className="gha-phonebar__icon">
                    <Icon size={25} />
                    {id === 'enquiries' && newEnquiries > 0 ? (
                      <span className="gha-phonebar__count" aria-label={`${newEnquiries} new`}>{newEnquiries}</span>
                    ) : null}
                  </span>
                  {label}
                </Link>
              ))}
              <button type="button" onClick={() => setDrawerOpen(true)} aria-expanded={drawerOpen} aria-controls="gha-sidebar">
                <span className="gha-phonebar__icon">
                  <GhIconMenu size={25} />
                </span>
                Menu
              </button>
            </nav>
          ) : null}
        </div>
      </div>
    </div>
    </Tooltip.Provider>
  );
}
