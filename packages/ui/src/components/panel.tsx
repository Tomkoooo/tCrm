import Link from 'next/link';
import { cn } from '@crm/lib';
import type { BadgeTone } from './data-table/types';

/** Header band + outline per urgency — the dashboard's colour hierarchy. */
const PANEL_TONE: Record<BadgeTone, { section: string; header: string }> = {
  danger: {
    section: 'border-danger-border',
    header: 'bg-danger-soft text-danger-soft-foreground border-danger-border',
  },
  warning: {
    section: 'border-warning-border',
    header: 'bg-warning-soft text-warning-soft-foreground border-warning-border',
  },
  info: {
    section: 'border-info-border',
    header: 'bg-info-soft text-info-soft-foreground border-info-border',
  },
  success: {
    section: 'border-success-border',
    header: 'bg-success-soft text-success-soft-foreground border-success-border',
  },
  neutral: { section: '', header: 'bg-card-header' },
};

/** Titled dashboard panel with an optional "see all" link. */
export function Panel({
  title,
  description,
  href,
  hrefLabel = 'Összes',
  tone = 'neutral',
  className,
  children,
}: {
  title: string;
  description?: string;
  href?: string;
  hrefLabel?: string;
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        'bg-card overflow-hidden rounded-xl border shadow-sm',
        PANEL_TONE[tone].section,
        className
      )}
    >
      <header
        className={cn(
          'flex items-center justify-between gap-2 border-b px-5 py-3',
          PANEL_TONE[tone].header
        )}
      >
        <div>
          <h2 className="text-base font-semibold leading-6">{title}</h2>
          {description && (
            <p
              className={cn('text-xs', tone === 'neutral' ? 'text-muted-foreground' : 'opacity-80')}
            >
              {description}
            </p>
          )}
        </div>
        {href && (
          <Link
            href={href}
            className={cn(
              'text-xs underline underline-offset-2',
              tone === 'neutral'
                ? 'text-muted-foreground hover:text-foreground'
                : 'opacity-80 hover:opacity-100'
            )}
          >
            {hrefLabel}
          </Link>
        )}
      </header>
      <div className="px-5 py-4">{children}</div>
    </section>
  );
}
