import { describe, expect, it } from 'vitest';
import { custody, isAdvance, loanStages, passCode, recipientLabel, stageIndex, stageReadout, statusTone } from '../src/loan-stages';
import type { Status } from '../src/demo';

describe('the handoff line', () => {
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
    expect(stageReadout('approved')).toBe('Step 2 of 5 · Approved for pickup');
    expect(stageReadout('returned')).toBe('Step 5 of 5 · Receipt confirmed');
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
  it('shows the item with the borrower only between collection and confirmed return', () => {
    const holders = (['pending', 'approved', 'onLoan', 'returnReported', 'returned', 'declined'] as Status[]).map(custody);
    expect(holders).toEqual(['lender', 'lender', 'borrower', 'borrower', 'lender', 'lender']);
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
    expect(statusTone('returned')).toBe('closed');
    expect(statusTone('declined')).toBe('declined');
  });
});
