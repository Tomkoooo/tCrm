import * as React from 'react';

import { cn } from '@crm/lib';

function Card({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card"
      className={cn(
        // A banded header sits flush with the top edge of the card.
        'bg-card text-card-foreground flex flex-col gap-6 rounded-xl border py-6 shadow-sm has-[>[data-band]]:pt-0',
        className
      )}
      {...props}
    />
  );
}

function CardHeader({
  className,
  band = false,
  ...props
}: React.ComponentProps<'div'> & {
  /** Opt-in: tinted header band with a bottom border, so the section title stands apart from the body. */
  band?: boolean;
}) {
  return (
    <div
      data-slot="card-header"
      data-band={band || undefined}
      className={cn(
        '@container/card-header has-data-[slot=card-action]:grid-cols-[1fr_auto] [.border-b]:pb-6 grid auto-rows-min grid-rows-[auto_auto] items-start gap-1.5 px-6',
        band && 'bg-card-header [.border-b]:pb-4 grid-rows-none rounded-t-xl border-b py-4',
        className
      )}
      {...props}
    />
  );
}

function CardTitle({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-title"
      className={cn('font-semibold leading-none', className)}
      {...props}
    />
  );
}

function CardDescription({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-description"
      className={cn('text-muted-foreground text-sm', className)}
      {...props}
    />
  );
}

function CardAction({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-action"
      className={cn('col-start-2 row-span-2 row-start-1 self-start justify-self-end', className)}
      {...props}
    />
  );
}

function CardContent({ className, ...props }: React.ComponentProps<'div'>) {
  return <div data-slot="card-content" className={cn('px-6', className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="card-footer"
      className={cn('[.border-t]:pt-6 flex items-center px-6', className)}
      {...props}
    />
  );
}

export { Card, CardHeader, CardFooter, CardTitle, CardAction, CardDescription, CardContent };
