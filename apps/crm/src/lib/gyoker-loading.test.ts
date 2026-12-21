import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

describe('root loading boundary', () => {
  // T-19: with a Suspense boundary at the app root, a server action that calls
  // revalidatePath sometimes never commits (React loses the retry of the suspended
  // transition): the record is saved, but the submit button spins forever.
  it('has no app/loading.tsx', () => {
    expect(existsSync(path.resolve(__dirname, '../app/loading.tsx'))).toBe(false);
  });
});
