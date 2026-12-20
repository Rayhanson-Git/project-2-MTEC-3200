import { describe, expect, it } from 'vitest';
import { decodePickup, encodePickup, formatSchedule, timestamp } from '../src/loan-schedule';

const pickup = { location: 'Photography Lab desk', at: '2026-12-21T16:00:00.000Z', instructions: 'Ask at the front counter.' };

describe('pickup notes', () => {
  it('round-trips a pickup through the stored decision note', () => {
    expect(decodePickup(encodePickup(pickup))).toEqual(pickup);
  });

  it('leaves ordinary decision notes alone', () => {
    expect(decodePickup('Pick up during open lab hours.')).toBeUndefined();
    expect(decodePickup('Handoff pickup: not json')).toBeUndefined();
    expect(decodePickup('Handoff pickup: {"location":"Desk"}')).toBeUndefined();
  });

  it('rejects a pickup whose time is not a stored timestamp', () => {
    expect(decodePickup(encodePickup({ ...pickup, at: 'tomorrow' }))).toBeUndefined();
  });
});

describe('timestamps', () => {
  it('accepts only the exact ISO form the app stores', () => {
    expect(timestamp('2026-12-21T16:00:00.000Z')).toBe(Date.UTC(2026, 11, 21, 16));
    expect(timestamp('2026-12-21T16:00:00Z')).toBeUndefined();
    expect(timestamp('2026-02-30T16:00:00.000Z')).toBeUndefined();
    expect(timestamp('Same day')).toBeUndefined();
    expect(timestamp(undefined)).toBeUndefined();
  });

  it('shows older free-text return arrangements as written', () => {
    expect(formatSchedule('Same day')).toBe('Same day');
    expect(formatSchedule(pickup.at)).toMatch(/2026/);
  });
});
