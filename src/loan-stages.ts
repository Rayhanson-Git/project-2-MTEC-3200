// The five stages a loan passes through, as the handoff line draws them, and the small facts the pass shows.
// Plain functions, no React Native, so the tests can cover them.
import type { Role, Status } from './demo';

export const loanStages: { status: Status; label: string; short: string }[] = [
  { status: 'pending', label: 'Requested', short: 'Requested' },
  { status: 'approved', label: 'Approved for pickup', short: 'Approved' },
  { status: 'onLoan', label: 'Collected', short: 'Collected' },
  { status: 'returnReported', label: 'Return reported', short: 'Returned' },
  { status: 'returned', label: 'Receipt confirmed', short: 'Confirmed' },
];

/** The stage a status sits on, from 0 to 4, or -1 for a declined request, which leaves the line. */
export function stageIndex(status: Status) {
  return loanStages.findIndex(stage => stage.status === status);
}

export type Tone = 'neutral' | 'positive' | 'waiting' | 'closed' | 'declined';

/** How a status reads at a glance: waiting on someone, ready to act on, or finished. */
export function statusTone(status: Status): Tone {
  if (status === 'approved') return 'positive';
  if (status === 'returned') return 'closed';
  if (status === 'declined') return 'declined';
  return 'waiting';
}

export type Custody = 'lender' | 'borrower' | 'checkIn';

/**
 * Where the item is at this stage. After the borrower reports a return, the records say only that it is on its way
 * back: the desk has not checked it in yet, so neither side is named as holding it.
 */
export function custody(status: Status): Custody {
  if (status === 'returnReported') return 'checkIn';
  return status === 'onLoan' ? 'borrower' : 'lender';
}

/** A short reference printed on the pass, so a borrower and the desk can name the same loan out loud. */
export function passCode(id: string) {
  let hash = 2166136261;
  for (const character of id) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).toUpperCase().padStart(8, '0').slice(0, 4);
}

/** Whether moving from one status to another is a step forward along the line, which the pass animates. */
export function isAdvance(from: Status | undefined, to: Status) {
  if (!from || from === to) return false;
  const start = stageIndex(from), end = stageIndex(to);
  return start >= 0 && end > start;
}

/** The one-line readout under the line, for example "Step 2 of 5 · Approved for pickup". */
export function stageReadout(status: Status) {
  const index = stageIndex(status);
  if (index < 0) return 'Request declined';
  return `Step ${index + 1} of ${loanStages.length} · ${loanStages[index].label}`;
}

/** Who the pass says the item is going to. The loan records carry no borrower name, so the desk sees a role. */
export function recipientLabel(role: Role) {
  return role === 'borrower' ? 'You' : 'Borrower';
}
