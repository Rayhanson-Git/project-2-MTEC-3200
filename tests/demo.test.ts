import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  allowedLoanActions, backRoute, borrowerRequestIssue, demoReducer, deskLoans, equipmentAvailability, matchesSearch,
  statusDetail, type DemoState, type Equipment, type Loan,
} from '../src/demo';
import { classDemoEquipment, sampleEquipment, sampleLoans } from '../lib/sample-data';

const now = Date.UTC(2026, 11, 20, 15);
const iso = (hoursFromNow: number) => new Date(now + hoursFromNow * 3_600_000).toISOString();

const camera: Equipment = sampleEquipment[0];
const fresh = (loans: Loan[] = []): DemoState => ({ route: { page: 'home' }, equipment: sampleEquipment, loans, nextId: 1 });

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(now);
});
afterEach(() => vi.useRealTimers());

describe('availability', () => {
  it('reserves an item while a loan is approved, collected or being returned', () => {
    for (const status of ['approved', 'onLoan', 'returnReported'] as const) {
      expect(equipmentAvailability(camera, [{ id: 'l', equipmentId: 'camera', status }])).toBe('Reserved or on loan');
    }
    expect(equipmentAvailability(camera, [{ id: 'l', equipmentId: 'camera', status: 'returned' }])).toBe('Available');
    expect(equipmentAvailability(sampleEquipment[2], [])).toBe('Unavailable');
  });

  it('stops a second request while one is waiting', () => {
    expect(borrowerRequestIssue(camera, [{ id: 'l', equipmentId: 'camera', status: 'pending' }])).toMatch(/already/);
    expect(borrowerRequestIssue(camera, [])).toBeUndefined();
  });

  it('shows the lender pending requests and staff only handoffs', () => {
    const loans: Loan[] = [
      { id: 'a', equipmentId: 'camera', status: 'pending' },
      { id: 'b', equipmentId: 'recorder', status: 'approved' },
      { id: 'c', equipmentId: 'tripod', status: 'returned' },
    ];
    expect(deskLoans('lender', loans).map(loan => loan.id)).toEqual(['a', 'b']);
    expect(deskLoans('staff', loans).map(loan => loan.id)).toEqual(['b']);
  });
});

describe('roles', () => {
  it('lets each role take only its own next step', () => {
    expect(allowedLoanActions('borrower', 'approved')).toEqual([]);
    expect(allowedLoanActions('lender', 'approved').map(option => option.action)).toEqual(['collect']);
    expect(allowedLoanActions('borrower', 'onLoan').map(option => option.action)).toEqual(['stillUsing', 'reportReturn']);
    expect(allowedLoanActions('staff', 'returnReported').map(option => option.action)).toEqual(['confirmReturn']);
    expect(allowedLoanActions('borrower', 'returnReported')).toEqual([]);
  });

  it('describes the same stage differently for the borrower and the desk', () => {
    expect(statusDetail('approved', 'borrower')).not.toEqual(statusDetail('approved', 'lender'));
    expect(statusDetail('approved', 'staff')).toMatch(/record the collection/);
  });

  it('sends Back to the screen the user came from', () => {
    expect(backRoute({ page: 'request', itemId: 'camera', fromHome: true })).toEqual({ page: 'home' });
    expect(backRoute({ page: 'request', itemId: 'camera', filters: { query: 'lens' } }))
      .toEqual({ page: 'equipment', filters: { query: 'lens' } });
    expect(backRoute({ page: 'loan', loanId: 'x', role: 'borrower' })).toEqual({ page: 'activity' });
    expect(backRoute({ page: 'loan', loanId: 'x', role: 'staff' })).toEqual({ page: 'desk', role: 'staff' });
  });
});

describe('a camera loan from request to confirmed return', () => {
  it('moves through every stage in order', () => {
    let state = demoReducer(fresh(), { type: 'navigate', route: { page: 'request', itemId: 'camera' } });
    state = demoReducer(state, { type: 'request', expectedReturn: iso(48), requestNote: '' });
    expect(state.feedback).toEqual({ text: 'Request sent' });
    const id = state.loans[0].id;
    expect(state.loans[0]).toMatchObject({ equipmentId: 'camera', status: 'pending' });

    state = demoReducer(state, { type: 'navigate', route: { page: 'review', loanId: id } });
    state = demoReducer(state, { type: 'decide', decision: 'approved',
      pickup: { location: 'Photography Lab desk', at: iso(20), instructions: 'Front counter' } });
    expect(state.loans[0]).toMatchObject({ status: 'approved', pickupAt: iso(20), decisionNote: 'Front counter' });

    state = demoReducer(state, { type: 'navigate', route: { page: 'loan', loanId: id, role: 'lender' } });
    state = demoReducer(state, { type: 'updateLoan', action: 'collect', note: '' });
    expect(state.loans[0].status).toBe('onLoan');

    state = demoReducer(state, { type: 'navigate', route: { page: 'loan', loanId: id, role: 'borrower' } });
    state = demoReducer(state, { type: 'updateLoan', action: 'stillUsing', note: '  ' });
    expect(state.loans[0].usageNote).toBe('The borrower is still using the equipment.');
    state = demoReducer(state, { type: 'updateLoan', action: 'reportReturn', note: 'Left with the desk attendant.' });
    expect(state.loans[0]).toMatchObject({ status: 'returnReported', returnNote: 'Left with the desk attendant.' });

    state = demoReducer(state, { type: 'navigate', route: { page: 'loan', loanId: id, role: 'staff' } });
    state = demoReducer(state, { type: 'updateLoan', action: 'confirmReturn', note: '' });
    expect(state.loans[0].status).toBe('returned');
  });

  it('refuses a return time in the past', () => {
    const state = demoReducer({ ...fresh(), route: { page: 'request', itemId: 'camera' } },
      { type: 'request', expectedReturn: iso(-1), requestNote: '' });
    expect(state.feedback?.error).toBe(true);
    expect(state.loans).toHaveLength(0);
  });

  it('refuses a pickup after the proposed return', () => {
    const loan: Loan = { id: 'l1', equipmentId: 'camera', status: 'pending', expectedReturn: iso(10) };
    const state = demoReducer({ ...fresh([loan]), route: { page: 'review', loanId: 'l1' } },
      { type: 'decide', decision: 'approved', pickup: { location: 'Desk', at: iso(12), instructions: '' } });
    expect(state.feedback?.error).toBe(true);
    expect(state.loans[0].status).toBe('pending');
  });

  it('keeps a decline note', () => {
    const loan: Loan = { id: 'l1', equipmentId: 'camera', status: 'pending', expectedReturn: iso(10) };
    const state = demoReducer({ ...fresh([loan]), route: { page: 'review', loanId: 'l1' } },
      { type: 'decide', decision: 'declined', note: ' Being repaired ' });
    expect(state.loans[0]).toMatchObject({ status: 'declined', decisionNote: 'Being repaired' });
  });

  it('refuses an action from the wrong role', () => {
    const loan: Loan = { id: 'l1', equipmentId: 'camera', status: 'approved' };
    const state = demoReducer({ ...fresh([loan]), route: { page: 'loan', loanId: 'l1', role: 'borrower' } },
      { type: 'updateLoan', action: 'collect', note: '' });
    expect(state.feedback?.error).toBe(true);
    expect(state.loans[0].status).toBe('approved');
  });
});

describe('listings', () => {
  const listing = { name: 'Lens kit', pickupLocation: 'Media Lab', available: true };

  it('needs a title and a pickup location', () => {
    const state = demoReducer({ ...fresh(), route: { page: 'listing' } },
      { type: 'saveListing', listing: { ...listing, name: ' ' } });
    expect(state.feedback?.error).toBe(true);
  });

  it('keeps photos added on the device', () => {
    const state = demoReducer({ ...fresh(), route: { page: 'listing' } }, { type: 'saveListing', listing: {
      ...listing, photos: [{ kind: 'new', uri: 'file:///lens.jpg', base64: '/9j/' }],
    } });
    const saved = state.equipment.at(-1);
    expect(saved?.name).toBe('Lens kit');
    expect(saved?.photos?.[0].source.uri).toBe('file:///lens.jpg');
    expect(state.route).toEqual({ page: 'desk', role: 'lender' });
  });
});

describe('class demo records', () => {
  it('finds listings by pickup location and category as well as title', () => {
    expect(matchesSearch(camera, 'lab desk')).toBe(true);
    expect(matchesSearch(camera, 'cameras')).toBe(true);
    expect(matchesSearch(camera, 'camera audio')).toBe(false);
  });

  it('uses unique listings and loans that point at them', () => {
    const ids = classDemoEquipment.map(item => item.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const loan of sampleLoans) expect(ids).toContain(loan.equipmentId);
  });
});
