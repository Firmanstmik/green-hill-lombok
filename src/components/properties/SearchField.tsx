import { useState, type ReactNode } from 'react';
import * as Popover from '@radix-ui/react-popover';
import { GlassPopover } from '@/components/layout/GlassPopover';

export type SearchOption = { value: string; label: string };

/** Land size in m², as [from, to]; an empty side is open. */
export const LAND_SIZES = ['-1000', '1000-5000', '5000-10000', '10000-'];

/** One question of a search: its label, the answer chosen, and the list that opens. */
export function SearchField({ icon, label, any, options, value, onChange }: { icon: ReactNode; label: string; any: string; options: SearchOption[]; value: string; onChange: (value: string) => void }) {
  const [open, setOpen] = useState(false);
  const chosen = options.find((option) => option.value === value);
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger className="gh-search__field" aria-label={`${label}: ${chosen?.label ?? any}`}>
        {icon}
        <span>
          <small>{label}</small>
          <b>{chosen?.label ?? any}</b>
        </span>
        <svg viewBox="0 0 12 8" className="gh-search__caret" aria-hidden focusable="false">
          <path d="M1.5 1.5 6 6l4.500-4.500" />
        </svg>
      </Popover.Trigger>
      <GlassPopover open={open} className="gh-search__list" align="start" sideOffset={14} aria-label={label}>
        {[{ value: '', label: any }, ...options].map((option) => (
          <button
            key={option.value}
            type="button"
            aria-current={option.value === value ? 'true' : undefined}
            onClick={() => {
              onChange(option.value);
              setOpen(false);
            }}
          >
            {option.label}
          </button>
        ))}
      </GlassPopover>
    </Popover.Root>
  );
}

export function landRangeLabel(range: string, language: string, t: (key: string) => string): string {
  const number = (value: string) => Number(value).toLocaleString(language);
  const [from, to] = range.split('-');
  if (!from) return `< ${number(to)} m²`;
  if (!to) return `> ${number(from)} m²`;
  return t('properties.memo.sizeRange').replace('{from}', number(from)).replace('{to}', number(to));
}
