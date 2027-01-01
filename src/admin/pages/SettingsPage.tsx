import { useEffect, type ComponentType, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { GhIconGlobe, GhIconLetter, GhIconSeal } from '@/components/brand/GhIcons';
import type { IconProps } from '@/components/brand/GhIconMark';
import { useContactSettings } from '@/content/hooks';
import { useAdminSession } from '../AdminSession';
import { PageStatusChip, usePageStates } from '../content/ContentOverviewPage';
import { useAdminPath } from '../paths';
import { GhIconKey, GhIconPage, GhIconPerson } from '../ui/AdminIcons';
import { ChevronRight, LogOut } from '../ui/icons';
import { PageHead } from '../ui/primitives';
import { displayName, initials, useAdminUsers, useSelf } from '../users/usersApi';

const env = import.meta.env;

type RowProps = { to: string; icon: ComponentType<IconProps>; title: string; text: ReactNode; aside?: ReactNode };

function Row({ to, icon: Icon, title, text, aside }: RowProps) {
  return (
    <li>
      <Link className="gha-set-row" to={to}>
        <span className="gha-set-row__icon">
          <Icon size={28} />
        </span>
        <span className="gha-set-row__words">
          <span className="gha-set-row__title">{title}</span>
          <span className="gha-set-row__text">{text}</span>
        </span>
        {aside}
        <ChevronRight size={20} aria-hidden className="gha-set-row__go" />
      </Link>
    </li>
  );
}

/** The front door of Settings: every topic, with what it is set to now. */
export function SettingsPage() {
  const { email, isLocalPreview, repository, signOut } = useAdminSession();
  const { admin, site } = useAdminPath();
  const contact = useContactSettings();
  const { states } = usePageStates();
  const self = useSelf();
  const users = useAdminUsers();

  useEffect(() => {
    document.title = 'Settings · Green Hill Admin';
  }, []);

  const name = self ? displayName(self) : email ?? 'Local preview';
  const people = users.data?.filter((user) => user.isAdmin).length;
  const connections = [
    { name: 'Database', on: repository?.mode === 'supabase', text: 'Opportunities, enquiries, notes and photographs' },
    { name: 'Maps', on: Boolean(env.VITE_MAPBOX_ACCESS_TOKEN), text: 'The map on opportunity pages' },
    { name: 'Website address', on: Boolean(env.VITE_SITE_URL), text: 'Links and pictures when a page is shared' },
    { name: 'Visitor statistics', on: Boolean(env.VITE_GA4_MEASUREMENT_ID || env.VITE_META_PIXEL_ID), text: 'Google Analytics or Meta' },
  ];

  return (
    <div className="gha-enter gha-settings">
      <PageHead title="Settings" lead="How people reach you, how Green Hill appears in Google, and who can sign in." />

      <section className="gha-me" aria-label="Signed in as">
        <span className="gha-me__avatar" aria-hidden>
          {self ? initials(self) : 'GH'}
        </span>
        <div className="gha-me__words">
          <p className="gha-me__name">{name}</p>
          <p>{self?.fullName ? email : self ? 'Add your name, so the overview can greet you' : 'Kept in this browser only'}</p>
        </div>
        <div className="gha-me__actions">
          <Link className="gha-btn gha-btn--primary" to={admin('/settings/account')}>
            {self && !self.fullName ? 'Add your name' : 'Edit your account'}
          </Link>
          <button type="button" className="gha-btn gha-btn--secondary" onClick={() => void signOut()}>
            <LogOut size={18} aria-hidden />
            Sign out
          </button>
        </div>
      </section>

      <div className="gha-set-groups">
        <section aria-labelledby="gha-set-website">
          <h2 className="gha-h2" id="gha-set-website">
            The website
          </h2>
          <ul className="gha-set-list">
            <Row
              to={admin('/settings/site')}
              icon={GhIconLetter}
              title="Contact details"
              text={
                <>
                  <span>WhatsApp {contact.whatsappDisplay}</span>
                  <span>{contact.email}</span>
                </>
              }
            />
            <Row
              to={admin('/settings/seo')}
              icon={GhIconGlobe}
              title="Google & sharing"
              text="The title, words and picture people see in Google and WhatsApp"
              aside={<PageStatusChip state={states?.seo} />}
            />
            <Row to={admin('/content/footer')} icon={GhIconPage} title="Menu & footer" text="What the top and bottom of every page say" />
          </ul>
        </section>

        <section aria-labelledby="gha-set-admin">
          <h2 className="gha-h2" id="gha-set-admin">
            This admin
          </h2>
          <ul className="gha-set-list">
            <Row
              to={admin('/users')}
              icon={GhIconPerson}
              title="People with access"
              text={people ? `${people} ${people === 1 ? 'person' : 'people'} can sign in` : 'Who can sign in and make changes'}
            />
            <Row to={admin('/settings/account')} icon={GhIconSeal} title="Your account" text="Your name and language" />
            <Row
              to={isLocalPreview ? admin('/settings/account') : site('/auth/update-password')}
              icon={GhIconKey}
              title="Password"
              text="Choose a new password for signing in"
            />
          </ul>
        </section>
      </div>

      <section aria-labelledby="gha-set-connections">
        <div className="gha-section__head">
          <h2 className="gha-h2" id="gha-set-connections">
            Connections
          </h2>
          <p className="gha-meta">Looked after by your developer</p>
        </div>
        <ul className="gha-links">
          {connections.map((item) => (
            <li key={item.name}>
              <span className="gha-links__name">{item.name}</span>
              <span className="gha-links__text">{item.text}</span>
              <span className="gha-links__state" data-on={item.on}>
                {item.on ? 'Connected' : 'Not set up'}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="gha-set-good">
        <h2 className="gha-h2" id="gha-set-good">
          Good to know
        </h2>
        <dl className="gha-good">
          <div>
            <dt>Prices</dt>
            <dd>Rupiah unless you choose dollars or pounds for an opportunity. Visitors also see it in their own currency, as an estimate.</dd>
          </div>
          <div>
            <dt>Enquiries</dt>
            <dd>Website forms arrive here by themselves. Opportunity pages go straight to WhatsApp, so add those conversations with “Record enquiry”.</dd>
          </div>
          <div>
            <dt>Access</dt>
            <dd>Everyone with access can change everything. The database checks each change, not only this screen.</dd>
          </div>
        </dl>
      </section>
    </div>
  );
}
