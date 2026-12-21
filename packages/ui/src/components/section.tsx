import type React from 'react';
import { cn } from '@crm/lib';
import { Card, CardContent, CardHeader, CardTitle } from './card';
import type { BadgeTone } from './data-table/types';

/** `tone` tints the header band, so a block that needs attention is recognisable at a glance. */
const BAND: Record<BadgeTone, string> = {
  success: 'bg-success-soft',
  warning: 'bg-warning-soft',
  danger: 'bg-danger-soft',
  info: 'bg-info-soft',
  neutral: 'bg-card-header',
};

/** Titled block of a detail page: header band, optional action (e.g. "Szerkesztés"), body. */
export function Section({
  id,
  title,
  description,
  action,
  tone = 'neutral',
  className,
  children,
}: {
  id?: string;
  title: string;
  description?: string;
  action?: React.ReactNode;
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <Card id={id} className={cn('scroll-mt-14 gap-0 overflow-hidden py-0', className)}>
      <CardHeader band className={cn('flex flex-col gap-1 px-5 py-3', BAND[tone])}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <CardTitle className="text-base">{title}</CardTitle>
          {action}
        </div>
        {description ? <p className="text-muted-foreground text-xs">{description}</p> : null}
      </CardHeader>
      <CardContent className="px-5 py-4">{children}</CardContent>
    </Card>
  );
}
