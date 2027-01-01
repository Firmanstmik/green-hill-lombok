import { useEffect, useRef, useState } from 'react';
import * as Dropdown from '@radix-ui/react-dropdown-menu';
import { Check, ChevronDown } from './icons';

export type SelectOption<T extends string = string> = { value: T; label: string };

type SelectProps<T extends string> = {
  value: T;
  options: readonly SelectOption<T>[];
  onChange: (value: T) => void;
  id?: string;
  className?: string;
  /** When no visible label points at it. */
  'aria-label'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
  'aria-required'?: boolean;
};

/** Opens on the choice that is made, so the arrow keys continue from there. */
function Option({ option, chosen }: { option: SelectOption; chosen: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const atOpening = useRef(chosen);
  useEffect(() => {
    if (!atOpening.current) return;
    const frame = requestAnimationFrame(() => {
      ref.current?.scrollIntoView({ block: 'nearest' });
      ref.current?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <Dropdown.RadioItem ref={ref} className="gha-menu__item gha-menu__item--choice" value={option.value}>
      <span>{option.label}</span>
      <Dropdown.ItemIndicator className="gha-menu__tick">
        <Check size={18} aria-hidden />
      </Dropdown.ItemIndicator>
    </Dropdown.RadioItem>
  );
}

/** One choice out of a few, in the admin's own menu instead of the browser's. */
export function Select<T extends string>({ value, options, onChange, id, className = '', ...aria }: SelectProps<T>) {
  const trigger = useRef<HTMLButtonElement>(null);
  const [inDialog, setInDialog] = useState(false);
  useEffect(() => setInDialog(Boolean(trigger.current?.closest('[role="dialog"]'))), []);
  const valueId = id ? `${id}-value` : undefined;
  const current = options.find((option) => option.value === value);

  return (
    // Inside a dialog the page is locked, and only a modal menu can scroll there.
    <Dropdown.Root modal={inDialog}>
      <Dropdown.Trigger
        ref={trigger}
        id={id}
        className={`gha-select ${className}`}
        {...aria}
        aria-label={aria['aria-label'] ? `${aria['aria-label']}: ${current?.label ?? ''}` : undefined}
        aria-describedby={[valueId, aria['aria-describedby']].filter(Boolean).join(' ') || undefined}
      >
        <span className="gha-select__value" id={valueId}>
          {current?.label ?? value}
        </span>
        <ChevronDown size={18} aria-hidden />
      </Dropdown.Trigger>
      <Dropdown.Portal>
        <Dropdown.Content className="gha-menu gha-menu--select gha-portal" align="start" sideOffset={8} collisionPadding={12}>
          <Dropdown.RadioGroup value={value} onValueChange={(next) => onChange(next as T)}>
            {options.map((option) => (
              <Option key={option.value} option={option} chosen={option.value === value} />
            ))}
          </Dropdown.RadioGroup>
        </Dropdown.Content>
      </Dropdown.Portal>
    </Dropdown.Root>
  );
}
