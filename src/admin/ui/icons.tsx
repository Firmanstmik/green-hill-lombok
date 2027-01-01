import type { SVGProps } from 'react';

/*
 * The small icons of the admin: one soft line, and where a drawing has a heart,
 * one touch of the logo's gold. Anything not drawn here comes from the
 * website's own set.
 */
export * from '@/icons/iconsax';

type Props = SVGProps<SVGSVGElement> & { size?: number | string };

const GOLD = 'var(--gh-sun, #cf9d4c)';

function Line({ size = 20, children, strokeWidth = 1.6, ...rest }: Props) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" focusable="false" {...rest}>
      {children}
    </svg>
  );
}
const Dot = ({ x, y, r = 1.7 }: { x: number; y: number; r?: number }) => <circle className="gh-sun" cx={x} cy={y} r={r} fill={GOLD} stroke="none" />;

export const ChevronDown = (p: Props) => (
  <Line {...p}><path d="M6.500 9.500c1.800 1.600 3.700 3.300 5.500 5.200 1.800-1.900 3.700-3.600 5.500-5.200" /></Line>
);
export const ChevronRight = (p: Props) => (
  <Line {...p}><path d="M9.500 6.500c1.600 1.800 3.300 3.700 5.200 5.500-1.900 1.800-3.600 3.700-5.200 5.500" /></Line>
);
export const Check = (p: Props) => (
  <Line strokeWidth={2} {...p}><path d="M5 12.600c1.800 1.200 3.200 2.700 4.400 4.700C11.700 12.900 14.700 9.400 19 6.500" /></Line>
);
export const Plus = (p: Props) => (
  <Line {...p}><path d="M12 5v14M5 12h14" /></Line>
);
export const Pencil = (p: Props) => (
  <Line {...p}><path d="M4.500 19.500l1-4.300L16.300 4.400a2.100 2.100 0 0 1 3 0l.3.3a2.100 2.100 0 0 1 0 3L8.800 18.500ZM13.800 7l3.200 3.200" /><Dot x={18} y={19} /></Line>
);
export const Eye = (p: Props) => (
  <Line {...p}><path d="M2.800 12C5 7.900 8.200 5.800 12 5.800s7 2.100 9.200 6.200c-2.200 4.100-5.400 6.200-9.200 6.200S5 16.100 2.800 12Z" /><Dot x={12} y={12} r={2.700} /></Line>
);
export const EyeOff = (p: Props) => (
  <Line {...p}><path d="M9.300 6.200c.9-.3 1.800-.4 2.700-.4 3.800 0 7 2.100 9.200 6.200-.8 1.500-1.700 2.700-2.800 3.700M15.300 17.600c-1 .4-2.200.6-3.300.6-3.800 0-7-2.100-9.200-6.200 1-1.800 2.100-3.200 3.400-4.200M4.500 4.500l15 15" /></Line>
);
export const Copy = (p: Props) => (
  <Line {...p}><rect x="8.500" y="8.500" width="11.500" height="11.500" rx="3.200" /><path d="M15.500 5.500A2.500 2.500 0 0 0 13 4H7a3 3 0 0 0-3 3v6a2.500 2.500 0 0 0 1.500 2.500" /><Dot x={14.250} y={14.250} /></Line>
);
export const Archive = (p: Props) => (
  <Line {...p}><rect x="3.500" y="4.500" width="17" height="4.800" rx="1.800" /><path d="M5.200 9.500v7.300a2.700 2.700 0 0 0 2.700 2.700h8.200a2.700 2.700 0 0 0 2.700-2.700V9.500" /><path d="M10 13.300h4" stroke={GOLD} strokeWidth={2} /></Line>
);
export const ArchiveRestore = (p: Props) => (
  <Line {...p}><path d="M8.500 9.300H5.300a1.800 1.800 0 0 1-1.800-1.800V6.300a1.800 1.800 0 0 1 1.800-1.800h13.400a1.800 1.800 0 0 1 1.800 1.800v1.200a1.800 1.800 0 0 1-1.800 1.800h-3.200M5.200 9.500v7.300a2.700 2.700 0 0 0 2.700 2.700h8.200a2.700 2.700 0 0 0 2.700-2.700V9.500" /><path d="M12 16V9.300M9.700 11.400 12 9.100l2.300 2.300" stroke={GOLD} /></Line>
);
export const Trash2 = (p: Props) => (
  <Line {...p}><path d="M4.500 7h15M9 6.700l.6-1.600c.2-.6.700-.9 1.300-.9h2.200c.6 0 1.100.3 1.300.9l.6 1.600M6.300 7.200l.8 10.300a2.500 2.500 0 0 0 2.500 2.300h4.800a2.500 2.500 0 0 0 2.500-2.300l.8-10.300M10.300 11.200l.2 4.600M13.700 11.200l-.2 4.600" /></Line>
);
export const Star = ({ fill, ...p }: Props) => (
  <Line {...p}><path fill={fill ? GOLD : 'none'} stroke={fill ? GOLD : 'currentColor'} d="M12 3.800c.8 2.900 2 4.800 5.900 5.300.9.100 1.900.1 2.900.2-2.700 2-4.300 3.600-3.600 7 .2 1.100.5 2.300.9 3.700-2.600-1.700-4.100-2.800-6.100-2.800s-3.500 1.100-6.100 2.800c.4-1.400.7-2.600.9-3.700.7-3.400-.9-5-3.600-7 1-.1 2-.1 2.900-.2 3.900-.5 5.100-2.400 5.900-5.300Z" />{fill ? null : <Dot x={12} y={12.500} />}</Line>
);
export const Lock = (p: Props) => (
  <Line {...p}><rect x="4.800" y="10.300" width="14.400" height="9.900" rx="3.200" /><path d="M8 10.200V8a4 4 0 0 1 8 0v2.200" /><Dot x={12} y={15.250} /></Line>
);
export const Unlock = (p: Props) => (
  <Line {...p}><rect x="4.800" y="10.300" width="14.400" height="9.900" rx="3.200" /><path d="M8 10.200V7.600a4 4 0 0 1 7.600-1.700" /><Dot x={12} y={15.250} /></Line>
);
export const Send = (p: Props) => (
  <Line {...p}><path d="M20.300 3.700 3.800 9.400c-.6.200-.6 1 0 1.300l6.200 3.300 3.300 6.200c.3.600 1.100.6 1.300 0Z" /><path d="m10.200 13.800 4-4" stroke={GOLD} strokeWidth={1.900} /></Line>
);
export const LogOut = (p: Props) => (
  <Line {...p}><path d="M13.500 4.200H8A3.500 3.500 0 0 0 4.500 7.700v8.600A3.500 3.500 0 0 0 8 19.800h5.500" /><path d="M10.500 12h9.300M16.800 8.800c.9 1.200 1.900 2.200 3.200 3.200-1.300 1-2.300 2-3.200 3.200" stroke={GOLD} strokeWidth={1.900} /></Line>
);
export const KeyRound = (p: Props) => (
  <Line {...p}><circle cx="8.300" cy="8.300" r="4.800" /><path d="m11.800 11.800 7.700 7.700M15.300 15.300l2.100-2.100M18 18l1.900-1.900" /><Dot x={8.300} y={8.300} /></Line>
);
export const ArrowUpRight = (p: Props) => (
  <Line {...p}><path d="M11 5H8a3.500 3.500 0 0 0-3.500 3.500V16A3.500 3.500 0 0 0 8 19.500h7.500A3.500 3.500 0 0 0 19 16v-3" /><path d="M12 12c2.200-2.300 4.500-4.600 7.300-7.300M14.500 4.500c1.700.2 3.300.2 5 0-.2 1.700-.2 3.300 0 5" stroke={GOLD} strokeWidth={1.900} /></Line>
);
/** Available: open, with the sun in it. */
export const CircleOpen = (p: Props) => (
  <Line {...p}><circle cx="12" cy="12" r="8" /><Dot x={12} y={12} r={2.700} /></Line>
);
/** Reserved: being waited for. */
export const Hourglass = (p: Props) => (
  <Line {...p}><path d="M6.500 4h11M6.500 20h11M8 4.200c0 4 1.300 5.600 4 7.800 2.700-2.200 4-3.800 4-7.800M8 19.800c0-4 1.300-5.600 4-7.800 2.700 2.200 4 3.800 4 7.800" /><Dot x={12} y={17.200} /></Line>
);
/** Sold: agreed. */
export const Handshake = (p: Props) => (
  <Line {...p}><path d="M20 10.800A8.200 8.200 0 1 1 15.300 4.600" /><path d="M8.300 11.800c1.500.9 2.700 2.100 3.700 3.800 1.900-4.200 4.500-7.400 8-9.900" stroke={GOLD} strokeWidth={2} /></Line>
);
