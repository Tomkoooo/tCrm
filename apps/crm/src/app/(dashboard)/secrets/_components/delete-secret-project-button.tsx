'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';
import { toast } from 'sonner';
import { deleteSecretProjectAction } from '../actions';
import { Button, useConfirm } from '@crm/ui';

export function DeleteSecretProjectButton({ projectId }: { projectId: string }) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const { confirm, confirmDialog } = useConfirm();

  return (
    <>
      {confirmDialog}
      <Button
        type="button"
        variant="destructive"
        size="sm"
        loading={isPending}
        disabled={isPending}
        onClick={async () => {
          const ok = await confirm({
            title: 'Biztosan törli a teljes titok projektet és minden kulcsot?',
            confirmLabel: 'Törlés',
            destructive: true,
          });
          if (!ok) return;
          startTransition(async () => {
            const result = await deleteSecretProjectAction(projectId);
            if (result.success) {
              toast.success(result.message);
              router.push('/secrets');
              router.refresh();
            } else {
              toast.error(result.message ?? 'Törlés sikertelen');
            }
          });
        }}
      >
        Projekt törlése
      </Button>
    </>
  );
}
