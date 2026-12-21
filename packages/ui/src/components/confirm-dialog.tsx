'use client';

import { useCallback, useRef, useState } from 'react';
import { Button } from './button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from './dialog';

export interface ConfirmOptions {
  /** The question itself, e.g. „Törli a kategóriát?”. */
  title: string;
  description?: string;
  /** Label of the button that goes on. */
  confirmLabel?: string;
  /** Red confirm button for deletions. */
  destructive?: boolean;
}

/**
 * Own replacement for `window.confirm`: render `confirmDialog` once in the component and
 * `await confirm({ title })` in the handler.
 */
export function useConfirm() {
  const [options, setOptions] = useState<ConfirmOptions | null>(null);
  const [open, setOpen] = useState(false);
  const resolver = useRef<((ok: boolean) => void) | null>(null);

  const settle = useCallback((ok: boolean) => {
    resolver.current?.(ok);
    resolver.current = null;
    setOpen(false);
  }, []);

  const confirm = useCallback((next: ConfirmOptions) => {
    resolver.current?.(false);
    setOptions(next);
    setOpen(true);
    return new Promise<boolean>((resolve) => {
      resolver.current = resolve;
    });
  }, []);

  const confirmDialog = (
    <Dialog open={open} onOpenChange={(o) => !o && settle(false)}>
      <DialogContent {...(options?.description ? {} : { 'aria-describedby': undefined })}>
        <DialogHeader>
          <DialogTitle className="leading-snug">{options?.title}</DialogTitle>
          {options?.description ? (
            <DialogDescription>{options.description}</DialogDescription>
          ) : null}
        </DialogHeader>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button type="button" variant="outline" onClick={() => settle(false)}>
            Mégse
          </Button>
          <Button
            type="button"
            variant={options?.destructive ? 'destructive' : 'default'}
            onClick={() => settle(true)}
          >
            {options?.confirmLabel ?? 'Rendben'}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );

  return { confirm, confirmDialog };
}
