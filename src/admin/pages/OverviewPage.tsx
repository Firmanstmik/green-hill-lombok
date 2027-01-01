import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GhIconArrow, GhIconPlot } from '@/components/brand/GhIcons';
import { PAGES } from '@/content/schema';
import { useContactSettings } from '@/content/hooks';
import { useEnquiries, useOpportunities } from '../data/queries';
import { attentionItems, contentAttention, groupAttention } from '../domain/attention';
import { ENQUIRY_SOURCE_LABEL } from '../domain/enquiry';
import { isLive } from '../domain/opportunity';
import { PAGE_ROUTE } from '../content/fieldIndex';
import { usePageStates } from '../content/ContentOverviewPage';
import { lombokMoment } from '../lombokTime';
import { useAdminPath } from '../paths';
import { timeAgo } from '../ui/format';
import { GhIconEnquiry, GhIconPage, GhIconPen } from '../ui/AdminIcons';
import { OpportunityCard } from '../ui/OpportunityCard';
import { ReplyLink } from '../ui/ReplyLink';
import { useSelf } from '../users/usersApi';
import { EmptyState, EnquiryStatusBadge, ErrorState, SkeletonRows } from '../ui/primitives';

const TASKS = [
  { to: '/opportunities/new', title: 'Add an opportunity', icon: GhIconPlot },
  { to: '/enquiries?record=1', title: 'Record an enquiry', icon: GhIconEnquiry },
  { to: '/notes/new', title: 'Write a note', icon: GhIconPen },
  { to: '/content', title: 'Change the website', icon: GhIconPage },
];

const NUMBER = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
const count = (n: number) => NUMBER[n] ?? String(n);

export function OverviewPage() {
  const { admin } = useAdminPath();
  const opportunities = useOpportunities();
  const enquiries = useEnquiries();

  useEffect(() => {
    document.title = 'Overview · Green Hill Admin';
  }, []);

  const opps = useMemo(() => opportunities.data ?? [], [opportunities.data]);
  const enqs = useMemo(() => enquiries.data ?? [], [enquiries.data]);
  const live = opps.filter((o) => isLive(o.status) && o.visibility === 'public').length;
  const fresh = enqs.filter((e) => e.status === 'new').length;

  const { states } = usePageStates();
  const unfinished = useMemo(() => {
    const pages = PAGES.map((page) => ({
      key: page.key,
      title: page.key === 'site' ? 'Menu & footer' : page.title,
      to: PAGE_ROUTE[page.key],
      changes: states?.[page.key]?.status === 'changes',
      translations: states?.[page.key]?.translations ?? 0,
    }));
    return groupAttention([...attentionItems(opps, []), ...contentAttention(pages)]);
  }, [opps, states]);

  // The signed-in admin's own name when set; otherwise the site's contact name.
  const self = useSelf();
  const contactName = useContactSettings().name;
  const firstName = (self?.fullName || contactName).split(' ')[0] || 'Reece';
  const people = [...enqs].sort((a, b) => Number(b.status === 'new') - Number(a.status === 'new')).slice(0, 4);
  const recent = opps.filter((o) => o.status !== 'archived').slice(0, 4);
  const loading = opportunities.isLoading || enquiries.isLoading;

  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  const { greeting, photo, focus, when } = lombokMoment(now);

  return (
    <div className="gha-overview">
      <header className="gha-welcome">
        <img key={photo} className="gha-welcome__photo" src={photo} alt="" style={{ objectPosition: focus }} />
        <div className="gha-welcome__words">
          <p className="gha-welcome__when">{when}</p>
          <h1>
            {greeting}, {firstName}.
          </h1>
          {loading || opportunities.isError || enquiries.isError ? null : (
            <p className="gha-welcome__state">
              {fresh ? (
                <Link to={admin('/enquiries?status=new')}>
                  {count(fresh)} {fresh === 1 ? 'person is' : 'people are'} waiting for your reply
                </Link>
              ) : (
                'Everyone has had a reply'
              )}
              {', and '}
              <Link to={admin('/opportunities')}>
                {count(live).toLowerCase()} {live === 1 ? 'opportunity is' : 'opportunities are'} on the website
              </Link>
              .
            </p>
          )}
        </div>
      </header>

      <nav className="gha-tasks" aria-label="Start something">
        {TASKS.map(({ to, title, icon: Icon }) => (
          <Link key={to} className="gha-task" to={admin(to)}>
            <Icon size={30} />
            {title}
          </Link>
        ))}
      </nav>

      {opportunities.isError ? (
        <div className="gha-section">
          <ErrorState message={(opportunities.error as Error).message} onRetry={() => void opportunities.refetch()} />
        </div>
      ) : null}

      <section className="gha-section" aria-labelledby="gha-recent-opps">
        <div className="gha-section__head">
          <h2 className="gha-h2" id="gha-recent-opps">
            Your opportunities
          </h2>
          <Link className="gha-more" to={admin('/opportunities')}>
            See all
            <GhIconArrow size={18} />
          </Link>
        </div>
        {loading ? (
          <div className="gha-cards gha-cards--row" role="status" aria-label="Loading opportunities">
            {[0, 1, 2, 3].map((n) => (
              <span key={n} className="gha-skel gha-card--wait" />
            ))}
          </div>
        ) : recent.length === 0 ? (
          <div className="gha-panel">
            <EmptyState compact title="No opportunities yet" text="Your first opportunity will appear here as soon as you save it." />
          </div>
        ) : (
          <div className="gha-cards gha-cards--row">
            {recent.map((o) => (
              <OpportunityCard key={o.id} o={o} actions={false} />
            ))}
          </div>
        )}
      </section>

      <div className="gha-columns">
        <section className="gha-section" aria-labelledby="gha-recent-enq">
          <div className="gha-section__head">
            <h2 className="gha-h2" id="gha-recent-enq">
              People
            </h2>
            <Link className="gha-more" to={admin('/enquiries')}>
              All enquiries
              <GhIconArrow size={18} />
            </Link>
          </div>
          <div className="gha-panel">
            {loading ? (
              <SkeletonRows rows={2} />
            ) : people.length === 0 ? (
              <EmptyState compact title="No enquiries yet" text="Conversations appear here once someone reaches out." />
            ) : (
              <ul className="gha-people">
                {people.map((e) => (
                  <li key={e.id}>
                    <span className="gha-initial" aria-hidden>
                      {e.name.trim().charAt(0).toUpperCase() || '?'}
                    </span>
                    <span className="gha-people__who">
                      <Link to={admin(`/enquiries?id=${e.id}`)}>{e.name}</Link>
                      <span>{e.opportunityTitle || e.enquiryType || ENQUIRY_SOURCE_LABEL[e.source]}</span>
                      <span>
                        <EnquiryStatusBadge status={e.status} /> {timeAgo(e.createdAt)}
                      </span>
                    </span>
                    <ReplyLink enquiry={e} />
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="gha-section" aria-labelledby="gha-attention">
          <div className="gha-section__head">
            <h2 className="gha-h2" id="gha-attention">
              Worth finishing
            </h2>
          </div>
          <div className="gha-panel">
            {loading ? (
              <SkeletonRows rows={2} />
            ) : unfinished.length === 0 ? (
              <EmptyState compact title="Nothing left to finish" text="Every opportunity is complete and the website is up to date." />
            ) : (
              <ul className="gha-finish">
                {unfinished.map((group) => (
                  <li key={group.group}>
                    <Link to={admin(group.to)}>
                      <span>{group.summary}</span>
                      <span>
                        {group.items.slice(0, 2).map((item) => item.title).join(', ')}
                        {group.items.length > 2 ? ` and ${group.items.length - 2} more` : ''}
                      </span>
                      <GhIconArrow size={20} />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
