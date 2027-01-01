import { useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import { usePages } from '@/lib/usePages';
import { AdminPager } from '../ui/AdminPager';
import { Plus } from '../ui/icons';
import { useOpportunities } from '../data/queries';
import { useAdminPath } from '../paths';
import { GhIconKey } from '../ui/AdminIcons';
import { OpportunityCard } from '../ui/OpportunityCard';
import { EmptyState, ErrorState, PageHead, SkeletonRows } from '../ui/primitives';
import { EnquiryWorkspace } from './EnquiriesPage';

export function PrivatePage() {
  const { admin } = useAdminPath();
  const opportunities = useOpportunities();

  useEffect(() => {
    document.title = 'Private · Green Hill Admin';
  }, []);

  const privateOpps = useMemo(
    () => (opportunities.data ?? []).filter((o) => o.visibility === 'private' && o.status !== 'archived'),
    [opportunities.data],
  );
  const pages = usePages(privateOpps, { size: 6 });
  const top = useRef<HTMLElement>(null);

  return (
    <div className="gha-enter">
      <PageHead
        title="Green Hill Private"
        lead="Large opportunities and the investors asking about them, handled directly through Green Hill."
      />

      <div className="gha-alert gha-alert--info" style={{ marginBottom: 8 }}>
        <GhIconKey size={28} />
        <div>
          <span className="gha-alert__title">What visitors can see</span>
          <span>
            A private opportunity is never listed on the website. If you present it as a <strong>Teaser</strong>, Green
            Hill Private shows its page with only the details you switch on; everything else, including the investment
            memorandum and your internal notes, never leaves the database.
          </span>
        </div>
      </div>

      <section className="gha-section" aria-labelledby="gha-private-opps" ref={top}>
        <div className="gha-section__head">
          <h2 className="gha-h2" id="gha-private-opps">
            Private opportunities
          </h2>
          <Link className="gha-link" to={admin('/opportunities?visibility=private')}>
            Open in Opportunities
          </Link>
        </div>
        {opportunities.isLoading ? (
          <div className="gha-panel">
            <SkeletonRows rows={2} />
          </div>
        ) : opportunities.isError ? (
          <ErrorState message={(opportunities.error as Error).message} onRetry={() => void opportunities.refetch()} />
        ) : privateOpps.length === 0 ? (
          <div className="gha-panel">
            <EmptyState
              compact
              title="No private opportunities"
              text="To handle an opportunity privately, set its visibility to Private in Basics."
              action={
                <Link className="gha-btn gha-btn--secondary" to={admin('/opportunities/new')}>
                  <Plus size={16} aria-hidden />
                  Add opportunity
                </Link>
              }
            />
          </div>
        ) : (
          <div className="gha-cards">
            {pages.items.map((o) => (
              <OpportunityCard key={o.id} o={o} />
            ))}
          </div>
        )}
        <AdminPager pages={pages} top={top} />
      </section>

      <section className="gha-section" aria-labelledby="gha-private-enq">
        <div className="gha-section__head">
          <h2 className="gha-h2" id="gha-private-enq">
            Private enquiries
          </h2>
        </div>
        <div style={{ marginTop: 12 }}>
          <EnquiryWorkspace privateOnly />
        </div>
      </section>
    </div>
  );
}
