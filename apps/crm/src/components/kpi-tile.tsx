import Link from 'next/link';
import { cn, type BadgeTone } from '@crm/ui';

/** Tile outline per urgency, so red/amber tiles stand out from the calm ones. */
const TILE_TONE: Record<BadgeTone, string> = {
  danger: 'border-danger-border bg-danger-soft/40',
  warning: 'border-warning-border bg-warning-soft/40',
  info: '',
  success: '',
  neutral: '',
};

/** Metric tile of a dashboard: label and big value — optionally a link to the list behind it. */
export function KpiTile({
  label,
  value,
  hint,
  tone = 'neutral',
  href,
}: {
  label: string;
  value: string | number;
  hint?: string;
  tone?: BadgeTone;
  href?: string;
}) {
  const body = (
    <div
      data-export-label={hint ? `${label} (${hint})` : label}
      data-export-value={String(value)}
      className={cn(
        'bg-card h-full rounded-xl border p-4 shadow-sm',
        TILE_TONE[tone],
        href && 'hover:bg-muted/40 transition-colors'
      )}
    >
      <div className="text-muted-foreground text-sm font-medium">{label}</div>
      <div className="text-2xl font-bold tabular-nums">{value}</div>
      {hint && <div className="text-muted-foreground text-xs">{hint}</div>}
    </div>
  );
  return href ? (
    <Link href={href} className="block">
      {body}
    </Link>
  ) : (
    body
  );
}
