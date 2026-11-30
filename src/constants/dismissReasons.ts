import type { DismissReason } from '../types/api.ts';

// The reasons a student can give for "Niet voor mij", in the order they are shown. The texts are
// in nl.json under dismiss.reasons. The type keeps this list in step with the API contract.
export const DISMISS_REASONS: readonly DismissReason[] = [
    'too_hard',
    'too_long',
    'not_interested',
    'already_read',
    'other',
];
