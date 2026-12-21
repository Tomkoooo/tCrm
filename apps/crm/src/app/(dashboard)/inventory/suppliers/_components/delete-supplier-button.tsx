'use client';

import { toast } from 'sonner';
import { useTransition } from 'react';
import { useRouter } from 'next/navigation';

import { deleteSupplierAction } from '../actions';
import { Button, useConfirm } from '@crm/ui';

export function DeleteSupplierButton({ id, name }: { id: string; name: string }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const { confirm, confirmDialog } = useConfirm();

  return (
    <>
      {confirmDialog}
      <Button
        type="button"
        variant="destructive"
        size="sm"
        loading={pending}
        disabled={pending}
        onClick={async () => {
          const ok = await confirm({
            title: `Törli a(z) „${name}” beszállítót?`,
            confirmLabel: 'Törlés',
            destructive: true,
          });
          if (!ok) return;
          startTransition(async () => {
            const result = await deleteSupplierAction(id);
            if (!result.success) {
              toast.error(result.message);
              return;
            }
            router.push('/inventory/suppliers');
            router.refresh();
          });
        }}
      >
        Beszállító törlése
      </Button>
    </>
  );
}
