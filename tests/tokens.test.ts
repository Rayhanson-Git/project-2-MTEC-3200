import { describe, expect, it } from 'vitest';
import { contrast, palettes, type ColorName, type Scheme } from '../src/tokens';

// Every text colour on every ground it appears on, at the WCAG AA level for normal text (4.5:1).
const grounds: ColorName[] = ['ground', 'surface', 'raised', 'sunken', 'field'];
const textPairs: [ColorName, ColorName[]][] = [
  ['ink', [...grounds, 'tint', 'sunSoft']],
  ['ink2', [...grounds, 'tint', 'sunSoft']],
  ['muted', [...grounds, 'sunSoft']],
  ['brandInk', [...grounds, 'tint']],
  ['onBrand', ['brand', 'brandPressed']],
  ['onSun', ['sun']],
  // status labels sit on their own container and on plain cards
  ['waitInk', ['waitSurface', 'surface', 'ground']],
  ['goInk', ['goSurface', 'surface', 'ground']],
  ['outInk', ['outSurface', 'surface', 'ground']],
  ['doneInk', ['doneSurface', 'surface', 'ground']],
  ['declinedInk', ['declinedSurface', 'surface', 'ground']],
  ['danger', ['dangerSurface', 'surface', 'ground', 'field']],
  // text drawn over the category tiles (the "No photo yet" captions and small labels)
  ['ink', ['tileCamera', 'tileAudio', 'tileLighting', 'tileComputing', 'tileAccessories', 'tileOther']],
];

// Edges that identify a control: text fields, selected options, error edges and the focus ring (WCAG 1.4.11, 3:1).
const edgePairs: [ColorName, ColorName][] = [
  ['edge', 'field'], ['edge', 'surface'], ['edge', 'ground'], ['brand', 'surface'], ['brand', 'ground'],
  ['danger', 'field'], ['focus', 'surface'], ['focus', 'ground'], ['brand', 'tint'],
];

describe.each(Object.keys(palettes) as Scheme[])('the %s palette', scheme => {
  const color = palettes[scheme];

  for (const [text, backgrounds] of textPairs) {
    for (const background of backgrounds) {
      it(`${text} text is readable on ${background}`, () => {
        expect(contrast(color[text], color[background])).toBeGreaterThanOrEqual(4.5);
      });
    }
  }

  for (const [edge, background] of edgePairs) {
    it(`a ${edge} edge stands out from ${background}`, () => {
      expect(contrast(color[edge], color[background])).toBeGreaterThanOrEqual(3);
    });
  }

  it('keeps body text well above the minimum', () => {
    expect(contrast(color.ink, color.ground)).toBeGreaterThanOrEqual(12);
    expect(contrast(color.ink2, color.surface)).toBeGreaterThanOrEqual(7);
  });
});

describe('the two palettes', () => {
  it('name the same colours', () => {
    expect(Object.keys(palettes.dark).sort()).toEqual(Object.keys(palettes.light).sort());
  });

  it('are valid six-digit colours', () => {
    for (const palette of Object.values(palettes)) {
      for (const value of Object.values(palette)) expect(value).toMatch(/^#[0-9A-F]{6}$/);
    }
  });
});

describe('contrast', () => {
  it('matches the published WCAG figures', () => {
    expect(contrast('#000000', '#FFFFFF')).toBeCloseTo(21, 5);
    expect(contrast('#777777', '#FFFFFF')).toBeCloseTo(4.48, 2);
  });
});
