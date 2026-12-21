'use client';

import {
  Children,
  Fragment,
  isValidElement,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';
import { Check, ChevronDown, X } from 'lucide-react';
import { cn } from '@crm/lib';
import { AnchoredDropdown } from './anchored-dropdown';
import { matchesTerms, searchTerms } from './data-table/text-match';

export type SearchSelectOption = {
  value: string;
  label: string;
  /** Group heading (from `<optgroup label>`). */
  group?: string;
  disabled?: boolean;
};

/**
 * Reads native `<option>` / `<optgroup>` children (arrays and fragments included) into a flat
 * option list, so a `<select>` can become a `<SearchSelect>` by renaming the tag.
 */
export function parseSelectChildren(children: ReactNode, group?: string): SearchSelectOption[] {
  const out: SearchSelectOption[] = [];
  Children.forEach(children, (child) => {
    if (!isValidElement(child)) return;
    const el = child as ReactElement<{
      value?: string | number;
      label?: string;
      disabled?: boolean;
      children?: ReactNode;
    }>;
    if (el.type === Fragment) {
      out.push(...parseSelectChildren(el.props.children, group));
    } else if (el.type === 'optgroup') {
      out.push(...parseSelectChildren(el.props.children, el.props.label));
    } else if (el.type === 'option') {
      const label = nodeToText(el.props.children) || el.props.label || '';
      out.push({
        value: el.props.value === undefined ? label : String(el.props.value),
        label,
        group,
        disabled: el.props.disabled,
      });
    }
  });
  return out;
}

function nodeToText(node: ReactNode): string {
  if (node === null || node === undefined || typeof node === 'boolean') return '';
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (Array.isArray(node)) return node.map(nodeToText).join('');
  if (isValidElement(node)) return nodeToText((node.props as { children?: ReactNode }).children);
  return '';
}

/** Options matching the typed text (accent-, case- and fragment-insensitive, any word order). */
export function filterSearchOptions(
  options: SearchSelectOption[],
  query: string
): SearchSelectOption[] {
  const terms = searchTerms(query);
  if (terms.length === 0) return options;
  return options.filter((o) => matchesTerms(`${o.group ?? ''} ${o.label}`, terms));
}

/** Label of the option holding `value` (empty string when there is none). */
export function selectedLabel(options: SearchSelectOption[], value: string): string {
  return options.find((o) => o.value === value)?.label ?? '';
}

/** Next enabled index in `dir` (wrapping); -1 when nothing can be picked. */
export function stepActive(options: SearchSelectOption[], from: number, dir: 1 | -1): number {
  const n = options.length;
  if (n === 0) return -1;
  let i = from;
  for (let k = 0; k < n; k++) {
    i = (i + dir + n) % n;
    if (!options[i]!.disabled) return i;
  }
  return -1;
}

/**
 * The sizing/flex part of a select's class list (`w-auto`, `flex-1`, `sm:col-span-2` …): the
 * wrapper around the input has to take part in the parent's layout, not just the input.
 */
export function layoutClasses(className?: string): string {
  return (className ?? '')
    .split(/\s+/)
    .filter((t) =>
      /^(w-|min-w-|max-w-|flex-|grow|shrink|basis-|col-|row-|self-|order-)/.test(
        t.split(':').pop() ?? ''
      )
    )
    .join(' ');
}

export const SEARCH_SELECT_CLASS =
  'border-input bg-background h-9 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none';

/** The shape native `onChange` handlers read: `e.target.value`. */
export type SearchSelectChangeEvent = {
  target: { value: string; name: string };
  currentTarget: { value: string; name: string };
};

export type SearchSelectProps = {
  /** `<option>` / `<optgroup>` children, like a native select. */
  children?: ReactNode;
  /** Alternative to children. */
  options?: SearchSelectOption[];
  name?: string;
  id?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (e: SearchSelectChangeEvent) => void;
  onValueChange?: (value: string) => void;
  required?: boolean;
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  form?: string;
  title?: string;
  'aria-label'?: string;
  'aria-labelledby'?: string;
  'aria-describedby'?: string;
  'aria-invalid'?: boolean;
};

/**
 * Searchable replacement for a native `<select>` — the value stays constrained to the options,
 * but the user can type to filter long lists instead of scrolling. Drop-in: same `<option>`
 * children, `name` (renders a form-submitting input, so Server-Action forms need no change),
 * `value` / `defaultValue`, `required`, `disabled`, and an `onChange` that receives
 * `{ target: { value } }`. An `<option value="">` is the "nothing chosen" entry.
 */
export function SearchSelect({
  children,
  options: optionsProp,
  name,
  id,
  value,
  defaultValue = '',
  onChange,
  onValueChange,
  required,
  disabled = false,
  placeholder,
  emptyMessage = 'Nincs találat',
  className,
  form,
  title,
  ...aria
}: SearchSelectProps) {
  const listId = useId();
  const options = useMemo(
    () => optionsProp ?? parseSelectChildren(children),
    [optionsProp, children]
  );
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const current = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const listRef = useRef<HTMLUListElement>(null);
  const hiddenRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => filterSearchOptions(options, query), [options, query]);
  const label = selectedLabel(options, current);

  // A native select returns to its default on <form reset>.
  useEffect(() => {
    const f = hiddenRef.current?.form;
    if (!f || controlled) return;
    const onReset = () => setInner(defaultValue);
    f.addEventListener('reset', onReset);
    return () => f.removeEventListener('reset', onReset);
  }, [controlled, defaultValue]);

  useEffect(() => {
    if (!open || active < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-idx="${active}"]`)
      ?.scrollIntoView({ block: 'nearest' });
  }, [open, active]);

  const openList = () => {
    if (disabled) return;
    if (!open) {
      setOpen(true);
      setQuery('');
      const idx = options.findIndex((o) => o.value === current && !o.disabled);
      setActive(idx);
    }
  };

  const close = () => {
    setOpen(false);
    setQuery('');
  };

  const pick = (option: SearchSelectOption) => {
    if (option.disabled) return;
    if (!controlled) setInner(option.value);
    const fieldName = name ?? '';
    onChange?.({
      target: { value: option.value, name: fieldName },
      currentTarget: { value: option.value, name: fieldName },
    });
    onValueChange?.(option.value);
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return openList();
      setActive((i) => stepActive(filtered, i, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter') {
      if (!open) return;
      e.preventDefault(); // never submits the surrounding form while the list is open
      const option = filtered[active] ?? (filtered.length === 1 ? filtered[0] : undefined);
      if (option) pick(option);
    } else if (e.key === 'Escape') {
      if (open) {
        e.preventDefault();
        e.stopPropagation(); // do not close a surrounding dialog as well
        close();
      }
    } else if (e.key === 'Tab') {
      close();
    }
  };

  // Group headings: print one when the group changes.
  let lastGroup: string | undefined;

  return (
    <AnchoredDropdown
      open={open && !disabled}
      onClose={close}
      id={listId}
      anchorClassName={layoutClasses(className)}
      className="max-h-[min(20rem,var(--radix-popover-content-available-height))]"
      anchor={
        <>
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-label={aria['aria-label']}
            aria-labelledby={aria['aria-labelledby']}
            aria-describedby={aria['aria-describedby']}
            aria-invalid={aria['aria-invalid']}
            title={title}
            autoComplete="off"
            disabled={disabled}
            value={open ? query : label}
            placeholder={open ? label || placeholder : placeholder}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(filterSearchOptions(options, e.target.value).findIndex((o) => !o.disabled));
            }}
            onFocus={openList}
            onClick={openList}
            onBlur={close}
            onKeyDown={onKeyDown}
            className={cn(
              SEARCH_SELECT_CLASS,
              'truncate pr-8 disabled:cursor-not-allowed disabled:opacity-50',
              className
            )}
          />
          <ChevronDown
            aria-hidden
            className="text-muted-foreground pointer-events-none absolute right-2 top-1/2 size-4 -translate-y-1/2"
          />
          {(name || required) && (
            <input
              ref={hiddenRef}
              type="text"
              name={name}
              form={form}
              value={current}
              required={required}
              disabled={disabled}
              readOnly
              tabIndex={-1}
              aria-hidden
              className="pointer-events-none absolute bottom-0 left-0 h-px w-full opacity-0"
            />
          )}
        </>
      }
    >
      {/* keep focus in the input while clicking items or dragging the scrollbar */}
      <ul ref={listRef} onMouseDown={(e) => e.preventDefault()}>
        {filtered.length === 0 && (
          <li className="text-muted-foreground px-3 py-2 text-sm">{emptyMessage}</li>
        )}
        {filtered.map((option, idx) => {
          const heading = option.group !== lastGroup ? option.group : undefined;
          lastGroup = option.group;
          return (
            <Fragment key={`${option.group ?? ''}|${option.value}|${idx}`}>
              {heading && (
                <li
                  role="presentation"
                  className="text-muted-foreground px-3 pb-1 pt-2 text-xs font-medium"
                >
                  {heading}
                </li>
              )}
              <li role="presentation">
                <button
                  type="button"
                  role="option"
                  data-idx={idx}
                  tabIndex={-1}
                  disabled={option.disabled}
                  aria-selected={option.value === current}
                  className={cn(
                    'hover:bg-accent flex w-full items-center gap-2 px-3 py-2 text-left text-sm disabled:opacity-50',
                    idx === active && 'bg-accent',
                    option.value === '' && 'text-muted-foreground'
                  )}
                  onClick={() => pick(option)}
                >
                  <span className="flex-1 break-words">{option.label || '—'}</span>
                  {option.value === current && <Check className="size-4 shrink-0" />}
                </button>
              </li>
            </Fragment>
          );
        })}
      </ul>
    </AnchoredDropdown>
  );
}

export type SearchMultiSelectProps = {
  options: SearchSelectOption[];
  name?: string;
  id?: string;
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
  emptyMessage?: string;
  className?: string;
  'aria-label'?: string;
};

/** Searchable multi-pick: chosen items show as removable chips, the list stays open while picking. */
export function SearchMultiSelect({
  options,
  name,
  id,
  value,
  defaultValue = [],
  onValueChange,
  disabled = false,
  placeholder = 'Keresés…',
  emptyMessage = 'Nincs találat',
  className,
  ...aria
}: SearchMultiSelectProps) {
  const listId = useId();
  const controlled = value !== undefined;
  const [inner, setInner] = useState(defaultValue);
  const current = controlled ? value : inner;
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(-1);
  const filtered = useMemo(() => filterSearchOptions(options, query), [options, query]);

  const set = (next: string[]) => {
    if (!controlled) setInner(next);
    onValueChange?.(next);
  };
  const toggle = (v: string) =>
    set(current.includes(v) ? current.filter((x) => x !== v) : [...current, v]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!open) return setOpen(true);
      setActive((i) => stepActive(filtered, i, e.key === 'ArrowDown' ? 1 : -1));
    } else if (e.key === 'Enter' && open) {
      e.preventDefault();
      const o = filtered[active];
      if (o && !o.disabled) toggle(o.value);
    } else if (e.key === 'Escape' && open) {
      e.preventDefault();
      e.stopPropagation();
      setOpen(false);
    } else if (e.key === 'Backspace' && query === '' && current.length > 0) {
      set(current.slice(0, -1));
    }
  };

  return (
    <AnchoredDropdown
      open={open && !disabled}
      onClose={() => setOpen(false)}
      id={listId}
      className="max-h-[min(20rem,var(--radix-popover-content-available-height))]"
      anchor={
        <div
          className={cn(
            'border-input bg-background flex min-h-9 w-full flex-wrap items-center gap-1 rounded-md border px-2 py-1 text-sm',
            className
          )}
        >
          {current.map((v) => (
            <span
              key={v}
              className="bg-secondary inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-xs"
            >
              {selectedLabel(options, v) || v}
              {!disabled && (
                <button
                  type="button"
                  aria-label="Eltávolítás"
                  onClick={() => toggle(v)}
                  className="hover:text-destructive"
                >
                  <X className="size-3" />
                </button>
              )}
            </span>
          ))}
          <input
            id={id}
            type="text"
            role="combobox"
            aria-expanded={open}
            aria-controls={listId}
            aria-label={aria['aria-label']}
            autoComplete="off"
            disabled={disabled}
            value={query}
            placeholder={current.length === 0 ? placeholder : undefined}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              setActive(0);
            }}
            onFocus={() => setOpen(true)}
            onClick={() => setOpen(true)}
            onBlur={() => {
              setOpen(false);
              setQuery('');
            }}
            onKeyDown={onKeyDown}
            className="min-w-24 flex-1 bg-transparent outline-none"
          />
          {name && current.map((v) => <input key={v} type="hidden" name={name} value={v} />)}
        </div>
      }
    >
      <ul onMouseDown={(e) => e.preventDefault()}>
        {filtered.length === 0 && (
          <li className="text-muted-foreground px-3 py-2 text-sm">{emptyMessage}</li>
        )}
        {filtered.map((o, idx) => (
          <li key={o.value} role="presentation">
            <button
              type="button"
              role="option"
              tabIndex={-1}
              disabled={o.disabled}
              aria-selected={current.includes(o.value)}
              onClick={() => toggle(o.value)}
              className={cn(
                'hover:bg-accent flex w-full items-center gap-2 px-3 py-2 text-left text-sm disabled:opacity-50',
                idx === active && 'bg-accent'
              )}
            >
              <span className="flex-1 break-words">{o.label}</span>
              {current.includes(o.value) && <Check className="size-4 shrink-0" />}
            </button>
          </li>
        ))}
      </ul>
    </AnchoredDropdown>
  );
}
