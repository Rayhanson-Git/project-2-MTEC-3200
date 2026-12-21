import { describe, expect, it } from 'vitest';
import {
  celebrates, custody, isAdvance, loanStages, passCode, passHeadline, recipientLabel, stageIndex, stageReadout, statusTone,
} from '../src/loan-stages';
import type { Status } from '../src/demo';

describe('the loan stages', () => {
  it('puts the five stages in the order a loan moves through them', () => {
    expect(loanStages.map(stage => stage.status)).toEqual(['pending', 'approved', 'onLoan', 'returnReported', 'returned']);
    expect(stageIndex('pending')).toBe(0);
    expect(stageIndex('returned')).toBe(4);
  });

  it('takes a declined request off the line', () => {
    expect(stageIndex('declined')).toBe(-1);
    expect(stageReadout('declined')).toBe('Request declined');
  });

  it('reads out the current stage', () => {
    expect(stageReadout('approved')).toBe('Step 2 of 5: Approved for pickup');
    expect(stageReadout('returned')).toBe('Step 5 of 5: Receipt confirmed');
  });

  it('animates only a step forward', () => {
    expect(isAdvance('pending', 'approved')).toBe(true);
    expect(isAdvance('approved', 'returned')).toBe(true);
    expect(isAdvance(undefined, 'approved')).toBe(false);
    expect(isAdvance('approved', 'approved')).toBe(false);
    expect(isAdvance('onLoan', 'approved')).toBe(false);
    expect(isAdvance('pending', 'declined')).toBe(false);
  });
});

describe('the handoff pass', () => {
  it('shows the item with the borrower only while it is on loan', () => {
    const holders = (['pending', 'approved', 'onLoan', 'returnReported', 'returned', 'declined'] as Status[]).map(custody);
    expect(holders).toEqual(['lender', 'lender', 'borrower', 'checkIn', 'lender', 'lender']);
  });

  it('gives each loan a short, stable reference', () => {
    expect(passCode('sample-recorder')).toMatch(/^[0-9A-F]{4}$/);
    expect(passCode('sample-recorder')).toBe(passCode('sample-recorder'));
    expect(passCode('sample-recorder')).not.toBe(passCode('sample-camera'));
  });

  it('names the recipient for whoever is reading', () => {
    expect(recipientLabel('borrower')).toBe('You');
    expect(recipientLabel('lender')).toBe('Borrower');
  });

  it('colours each status by what it asks of people', () => {
    expect(statusTone('approved')).toBe('positive');
    expect(statusTone('pending')).toBe('waiting');
    expect(statusTone('returnReported')).toBe('waiting');
    expect(statusTone('onLoan')).toBe('out');
    expect(statusTone('returned')).toBe('closed');
    expect(statusTone('declined')).toBe('declined');
  });

  it('opens with a plain sentence written for the reader', () => {
    expect(passHeadline('approved', 'borrower')).toBe('Ready to pick up');
    expect(passHeadline('approved', 'lender')).toBe('Pickup booked');
    expect(passHeadline('returnReported', 'staff')).toBe('Ready to check in');
    const statuses: Status[] = ['pending', 'approved', 'onLoan', 'returnReported', 'returned', 'declined'];
    for (const role of ['borrower', 'lender', 'staff'] as const) {
      for (const status of statuses) expect(passHeadline(status, role)).toMatch(/^[A-Z][^.!]+$/);
    }
  });

  it('celebrates only an approval or a confirmed return, and only as it happens', () => {
    expect(celebrates('pending', 'approved')).toBe(true);
    expect(celebrates('returnReported', 'returned')).toBe(true);
    expect(celebrates('approved', 'onLoan')).toBe(false);
    expect(celebrates(undefined, 'approved')).toBe(false);
    expect(celebrates('approved', 'approved')).toBe(false);
    expect(celebrates('pending', 'declined')).toBe(false);
  });
});
