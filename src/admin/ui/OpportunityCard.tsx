import { Link } from 'react-router-dom';
import { GhIconBed, GhIconEstate, GhIconPlot, GhIconVilla } from '@/components/brand/GhIcons';
import { STATUS_LABEL, formatArea, publicLocationLine, shortPrice, type Opportunity } from '../domain/opportunity';
import { OpportunityActions } from '../opportunityActions';
import { useAdminPath } from '../paths';
import { GhIconKey } from './AdminIcons';
import { MediaImg } from './media';

const KIND_ICON = { Villa: GhIconVilla, Development: GhIconEstate } as Record<string, typeof GhIconVilla>;

/** An opportunity as visitors know it: its photograph first. The whole card opens it. */
export function OpportunityCard({ o, actions = true }: { o: Opportunity; actions?: boolean }) {
  const { admin } = useAdminPath();
  const area = formatArea(o.landSize);
  const Kind = KIND_ICON[o.type] ?? GhIconPlot;
  const photo = o.images[0];
  return (
    <article className="gha-card" data-status={o.status}>
      <div className="gha-card__photo">
        {photo ? (
          <MediaImg src={photo} alt="" loading="lazy" decoding="async" />
        ) : (
          <span className="gha-card__blank">
            <Kind size={44} />
            Add a photograph
          </span>
        )}
        <span className={`gha-card__status gha-status gha-status--${o.status}`}>{STATUS_LABEL[o.status]}</span>
      </div>
      <div className="gha-card__words">
        <h3>
          <Link to={admin(`/opportunities/${o.id}`)}>{o.title || 'Untitled opportunity'}</Link>
        </h3>
        <p className="gha-card__place">{publicLocationLine(o) || 'Location not set'}</p>
        <ul className="gha-card__facts">
          {area ? <li><GhIconPlot size={21} />{area}</li> : null}
          {o.bedrooms ? <li><GhIconBed size={21} />{o.bedrooms}<span className="gha-sr-only"> bedrooms</span></li> : null}
          {o.visibility === 'private' ? <li><GhIconKey size={21} />{o.privateTeaser ? 'Private, teaser' : 'Private'}</li> : null}
          {!area && !o.bedrooms && o.visibility !== 'private' ? <li><Kind size={21} />{o.type || 'Type not set'}</li> : null}
        </ul>
        <p className="gha-card__price">{shortPrice(o) === 'On request' ? 'Price on request' : shortPrice(o) || 'Price not set'}</p>
      </div>
      {actions ? <div className="gha-card__menu"><OpportunityActions opportunity={o} /></div> : null}
    </article>
  );
}
