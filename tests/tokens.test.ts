import { describe, expect, it } from 'vitest';
import { color, contrast, type ColorName } from '../src/tokens';

// Every text colour on every ground it appears on, at the WCAG AA level for normal text (4.5:1).
const textPairs: [ColorName, ColorName[]][] = [
  ['ink', ['night', 'ground', 'surface', 'raised', 'sunken']],
  ['ink2', ['ground', 'surface', 'raised', 'sunken', 'media']],
  ['ice', ['night', 'ground', 'surface', 'raised', 'sunken']],
  ['muted', ['night', 'ground', 'surface', 'raised', 'sunken']],
  // crimson small text: the section indexes and the "Now" marker on the pass
  ['signal', ['ground', 'surface', 'raised', 'sunken']],
  ['danger', ['ground', 'surface', 'raised', 'sunken', 'dangerSurface']],
  ['go', ['surface', 'raised', 'goSurface']],
  ['wait', ['surface', 'raised', 'waitSurface']],
  ['onInk', ['ink', 'inkPressed']],
];

// Edges that identify a control: text fields, selected options, error edges (WCAG 1.4.11, 3:1).
const edgePairs: [ColorName, ColorName][] = [
  ['rule', 'ground'], ['rule', 'surface'], ['rule', 'raised'], ['rule', 'sunken'],
  ['ink2', 'surface'], ['ink2', 'raised'], ['ink', 'night'], ['danger', 'sunken'],
];

describe('colour contrast', () => {
  for (const [text, grounds] of textPairs) {
    for (const ground of grounds) {
      it(`${text} text is readable on ${ground}`, () => {
        expect(contrast(color[text], color[ground])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  for (const [edge, ground] of edgePairs) {
    it(`a ${edge} edge stands out from ${ground}`, () => {
      expect(contrast(color[edge], color[ground])).toBeGreaterThanOrEqual(3);
    });
  }

  it('matches the published WCAG figures', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });
});
