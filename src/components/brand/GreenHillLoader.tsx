import logoSolid from '@/assets/greenhill/hero/green-hill-logo-solid-112.webp';
import logoSolid2x from '@/assets/greenhill/hero/green-hill-logo-solid-168.webp';
import './GreenHillLoader.css';

/**
 * Green Hill's loading moment for route and session waits: the official logo
 * (the same files the public header uses, so usually already cached) and a fine
 * gold rule drawn beneath it. Invisible for the first 200 ms, so fast or cached
 * loads never flash. The opening of the site is BrandIntro.
 *
 * Sequence (after those 200 ms): logo 150→410 ms, gold rule 450→750 ms; while
 * still waiting, the logo breathes and the rule glints.
 */
export function GreenHillLoader({ label = 'Loading Green Hill' }: { label?: string }) {
  return (
    <div className="ghl ghl--wait" role="status" aria-live="polite">
      <div className="ghl__mark">
        <img
          className="ghl__logo"
          src={logoSolid}
          srcSet={`${logoSolid} 410w, ${logoSolid2x} 615w`}
          sizes="176px"
          alt=""
          width={176}
          height={48}
          decoding="async"
        />
        <span className="ghl__line" aria-hidden>
          <span className="ghl__line-fill" />
        </span>
      </div>
      <span className="ghl__label">{label}…</span>
    </div>
  );
}
