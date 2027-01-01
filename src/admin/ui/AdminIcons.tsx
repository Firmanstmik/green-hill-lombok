import { Mark, SUN, type IconProps } from '@/components/brand/GhIconMark';

/* The rooms of the admin, drawn by the same hand as the icons on the website:
   strokes that swell like the G of the logo, and one gold sun in each. */

/** Green Hill Private: a key, its bow around the sun. */
export function GhIconKey(props: IconProps) {
  return (
    <Mark {...props}>
      <path d="M11 3.500c-4.600 0-8 3.500-8 7.900 0 4.500 3.400 7.900 8 7.900 1.300 0 2.500-.3 3.600-.8l3 3.100 3.100-.1.100 3.300 3.300.100.1 3.600 1.400 1.200h4v-4.600L18.100 13.900c.5-1 .7-1.900.7-3 0-4.200-3.300-7.400-7.800-7.400Zm.8 1.700c3.200.2 5.200 2.700 5.200 5.900 0 1.200-.3 2.200-.9 3.200L27.700 26v1.900h-1.500l-.5-.5-.1-3.700-3.300-.1-.1-3.400-3.900.1-3.400-3.500c-1 .6-2.100.9-3.300.9-3.300 0-5.700-2.500-5.700-6.200 0-3.800 2.500-6.500 5.900-6.300Z" fillRule="evenodd" />
      <circle className="gh-sun" fill={SUN} cx="10.400" cy="10.300" r="2.900" />
    </Mark>
  );
}

/** Notes: a pen on the swell it has just written. */
export function GhIconPen(props: IconProps) {
  return (
    <Mark {...props}>
      <path d="M28.300 3.200c-8.800.9-15.300 6.100-18 15.300l-1.900 5.200 1.600.5 1.500-3.600c8.900-.3 15.400-6.500 16.800-17.400Zm-2.200 2.100c-1.600 7.700-6.200 12.300-13.300 13.400l7.700-8.300-1.200-1-7.300 7.700c2.300-6.500 7-10.600 14.100-11.800Z" fillRule="evenodd" />
      <circle className="gh-sun" fill={SUN} cx="7.800" cy="9" r="3" />
      <path d="M2.500 26.200c3.600 1.700 7.300 1.200 11.300-.9 5-2.600 9.300-3.900 15.700.3-5.600-1.500-9.500-.2-13.900 2.200-4.900 2.600-9.700 2.700-13.100-1.600Z" />
    </Mark>
  );
}

/** Website pages: a page with a view. */
export function GhIconPage(props: IconProps) {
  return (
    <Mark {...props}>
      <path d="M5.500 3h21A2.500 2.500 0 0 1 29 5.500v21a2.500 2.500 0 0 1-2.500 2.500h-21A2.500 2.500 0 0 1 3 26.500v-21A2.500 2.500 0 0 1 5.500 3Zm.7 1.700c-.6 0-1 .4-1 1v20.600c0 .6.4 1 1 1h20.100c.6 0 1-.4 1-1V5.700c0-.6-.4-1-1-1Z" fillRule="evenodd" />
      <circle className="gh-sun" fill={SUN} cx="21.300" cy="10.300" r="2.900" />
      <path d="M5 18.700c3.600-1 4.900-7.200 8.800-7.200 3.800 0 4.700 5.600 13.400 7.100-7.700.300-9.900-4.500-13.100-4.500-2.800 0-4 4.600-9.100 4.600Z" />
      <path d="M8 22.300c5.300-.6 10.700-.6 16 0v1.400c-5.300.5-10.700.5-16 0Z" />
    </Mark>
  );
}

/** Settings: two rails, one set to the sun. */
export function GhIconDials(props: IconProps) {
  return (
    <Mark {...props}>
      <path d="M3 9.700c5.300-.7 9.300-.9 14-.9v2.700c-4.700 0-8.700-.2-14-.9ZM25.500 8.900c1.300.1 2.300.3 3.500.6v1.300c-1.200.3-2.200.4-3.500.5Z" />
      <circle className="gh-sun" fill={SUN} cx="21.200" cy="10.100" r="4" />
      <path d="M29 21.200c-5.300-.700-9-.9-13.300-.9v2.700c4.300 0 8-.2 13.300-.9ZM6.500 20.500c-1.300.1-2.300.3-3.500.6v1.300c1.200.3 2.200.4 3.500.5Z" />
      <path d="M11 16.800a4.900 4.900 0 1 0 0 9.800 4.900 4.900 0 0 0 0-9.800Zm.4 1.700a3.200 3.200 0 1 1-.4 6.400 3.200 3.200 0 0 1 .4-6.400Z" fillRule="evenodd" />
    </Mark>
  );
}

/** Enquiries: what someone said, with the sun rising in it. */
export function GhIconEnquiry(props: IconProps) {
  return (
    <Mark {...props}>
      <path d="M16 3.500C8.500 3.500 3 8.100 3 14.300c0 3.700 1.900 6.800 5.100 8.700.1 2.300-.9 4.200-3 5.800 3.900-.1 6.900-1.400 8.900-3.700.7.100 1.300.1 2 .1 7.500 0 13-4.700 13-10.900S23.500 3.500 16 3.500Zm.8 1.800c6.100.1 10.300 3.800 10.300 9 0 5.300-4.500 9.100-11.100 9.100-1 0-2-.1-2.900-.3-.8 1.100-1.900 2-3.300 2.700.5-1.300.6-2.700.3-4.200-3.200-1.600-4.900-4.100-4.900-7.300 0-5.400 4.800-9.200 11.600-9Z" fillRule="evenodd" />
      <circle className="gh-sun" fill={SUN} cx="17.600" cy="11.800" r="3.100" />
      <path d="M8.300 17.800c2.800 1.300 5.100.9 7.700-.5 3-1.600 5.300-2.100 8.500.200-3-.5-5 .2-7.500 1.500-3.200 1.700-6.400 1.700-8.700-1.200Z" />
    </Mark>
  );
}

/** A person, the sun behind their shoulder. */
export function GhIconPerson(props: IconProps) {
  return (
    <Mark {...props}>
      <circle className="gh-sun" fill={SUN} cx="24.600" cy="7.600" r="3.100" />
      <path d="M14.500 3.500a6.700 6.700 0 1 0 0 13.400 6.700 6.700 0 0 0 0-13.400Zm.5 1.700a5 5 0 1 1-.5 9.900 5 5 0 0 1 .5-9.900Z" fillRule="evenodd" />
      <path d="M2.800 28.500c.5-6.300 5-9.700 11.900-9.700 7 0 11.600 3.400 12.300 9.700h-1.900c-1.100-4.900-4.800-7.600-10.100-7.600-5.700 0-9.300 2.700-10.100 7.600Z" />
    </Mark>
  );
}

/** More to do with this: three stones, the middle one gold. */
export function GhIconMore(props: IconProps) {
  return (
    <Mark {...props}>
      <circle cx="6.500" cy="16" r="2.700" />
      <circle className="gh-sun" fill={SUN} cx="16" cy="16" r="3.100" />
      <circle cx="25.500" cy="16" r="2.700" />
    </Mark>
  );
}

/** Everything else: three rooms and the sun. */
export function GhIconMenu(props: IconProps) {
  return (
    <Mark {...props}>
      <g fill="none" stroke="currentColor" strokeWidth="1.900">
        <rect x="4" y="4" width="10" height="10" rx="3.400" />
        <rect x="4" y="18" width="10" height="10" rx="3.400" />
        <rect x="18" y="18" width="10" height="10" rx="3.400" />
      </g>
      <circle className="gh-sun" fill={SUN} cx="23" cy="9" r="4.600" />
    </Mark>
  );
}

/** The sidebar itself: its panel narrows and its arrow turns as it closes. */
export function GhIconPanel({ open, ...props }: IconProps & { open: boolean }) {
  return (
    <Mark {...props} className="gha-panel-icon" data-open={open}>
      <rect x="3.500" y="5" width="25" height="22" rx="6.500" fill="none" stroke="currentColor" strokeWidth="1.900" />
      <rect className="gha-panel-icon__rail gh-sun" x="7.300" y="9" width="5.400" height="14" rx="2.200" fill={SUN} />
      <path className="gha-panel-icon__arrow" d="M22.300 11.800c-1.300 1.500-2.700 2.900-4.300 4.200 1.600 1.300 3 2.700 4.300 4.200" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </Mark>
  );
}
