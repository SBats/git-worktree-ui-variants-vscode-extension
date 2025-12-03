/**
 * Unit tests for color utility functions
 */

import { describe, it, expect } from 'vitest';
import {
  stringToHash,
  hslToHex,
  hexToRgb,
  getLuminance,
  getContrastRatio,
  getContrastTextColor,
  addAlpha,
  generateColorFromString,
  isValidHex,
} from '../src/ui/color-utils';

describe('stringToHash', () => {
  it('should return consistent hash for same string', () => {
    const hash1 = stringToHash('test');
    const hash2 = stringToHash('test');
    expect(hash1).toBe(hash2);
  });

  it('should return different hashes for different strings', () => {
    const hash1 = stringToHash('main');
    const hash2 = stringToHash('develop');
    expect(hash1).not.toBe(hash2);
  });

  it('should return non-negative numbers', () => {
    const hash = stringToHash('negative-test');
    expect(hash).toBeGreaterThanOrEqual(0);
  });

  it('should handle empty string', () => {
    const hash = stringToHash('');
    expect(typeof hash).toBe('number');
    expect(hash).toBeGreaterThanOrEqual(0);
  });
});

describe('hslToHex', () => {
  it('should convert red (0, 100, 50) correctly', () => {
    const hex = hslToHex(0, 100, 50);
    expect(hex).toBe('#ff0000');
  });

  it('should convert green (120, 100, 50) correctly', () => {
    const hex = hslToHex(120, 100, 50);
    expect(hex).toBe('#00ff00');
  });

  it('should convert blue (240, 100, 50) correctly', () => {
    const hex = hslToHex(240, 100, 50);
    expect(hex).toBe('#0000ff');
  });

  it('should convert black (0, 0, 0) correctly', () => {
    const hex = hslToHex(0, 0, 0);
    expect(hex).toBe('#000000');
  });

  it('should convert white (0, 0, 100) correctly', () => {
    const hex = hslToHex(0, 0, 100);
    expect(hex).toBe('#ffffff');
  });

  it('should convert gray (0, 0, 50) correctly', () => {
    const hex = hslToHex(0, 0, 50);
    expect(hex.toLowerCase()).toBe('#808080');
  });
});

describe('hexToRgb', () => {
  it('should parse 6-digit hex correctly', () => {
    const rgb = hexToRgb('#ff0000');
    expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('should parse 3-digit hex correctly', () => {
    const rgb = hexToRgb('#f00');
    expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('should handle hex without # prefix', () => {
    const rgb = hexToRgb('00ff00');
    expect(rgb).toEqual({ r: 0, g: 255, b: 0 });
  });

  it('should handle 8-digit hex with alpha', () => {
    const rgb = hexToRgb('#ff0000ff');
    expect(rgb).toEqual({ r: 255, g: 0, b: 0 });
  });

  it('should return null for invalid hex', () => {
    const rgb = hexToRgb('invalid');
    expect(rgb).toBeNull();
  });
});

describe('getLuminance', () => {
  it('should return 1 for white', () => {
    const luminance = getLuminance('#ffffff');
    expect(luminance).toBeCloseTo(1, 2);
  });

  it('should return 0 for black', () => {
    const luminance = getLuminance('#000000');
    expect(luminance).toBeCloseTo(0, 2);
  });

  it('should return intermediate value for gray', () => {
    const luminance = getLuminance('#808080');
    expect(luminance).toBeGreaterThan(0);
    expect(luminance).toBeLessThan(1);
  });
});

describe('getContrastRatio', () => {
  it('should return 21 for black on white', () => {
    const ratio = getContrastRatio('#000000', '#ffffff');
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('should return 21 for white on black', () => {
    const ratio = getContrastRatio('#ffffff', '#000000');
    expect(ratio).toBeCloseTo(21, 0);
  });

  it('should return 1 for same colors', () => {
    const ratio = getContrastRatio('#ff0000', '#ff0000');
    expect(ratio).toBeCloseTo(1, 2);
  });
});

describe('getContrastTextColor', () => {
  it('should return white for dark backgrounds', () => {
    expect(getContrastTextColor('#000000')).toBe('#ffffff');
    expect(getContrastTextColor('#553955')).toBe('#ffffff');
    expect(getContrastTextColor('#1e3a5f')).toBe('#ffffff');
  });

  it('should return black for light backgrounds', () => {
    expect(getContrastTextColor('#ffffff')).toBe('#000000');
    expect(getContrastTextColor('#ffff00')).toBe('#000000');
  });
});

describe('addAlpha', () => {
  it('should add full alpha (ff) for 1.0', () => {
    const result = addAlpha('#ff0000', 1);
    expect(result).toBe('#ff0000ff');
  });

  it('should add half alpha (80) for 0.5', () => {
    const result = addAlpha('#ff0000', 0.5);
    expect(result).toBe('#ff000080');
  });

  it('should add zero alpha (00) for 0', () => {
    const result = addAlpha('#ff0000', 0);
    expect(result).toBe('#ff000000');
  });

  it('should add 80% alpha (cc) for 0.8', () => {
    const result = addAlpha('#553955', 0.8);
    expect(result).toBe('#553955cc');
  });
});

describe('generateColorFromString', () => {
  it('should generate consistent colors', () => {
    const color1 = generateColorFromString('main');
    const color2 = generateColorFromString('main');
    expect(color1).toBe(color2);
  });

  it('should generate different colors for different strings', () => {
    const color1 = generateColorFromString('main');
    const color2 = generateColorFromString('develop');
    expect(color1).not.toBe(color2);
  });

  it('should generate valid hex colors', () => {
    const color = generateColorFromString('test-worktree');
    expect(isValidHex(color)).toBe(true);
  });

  it('should generate dark colors suitable for white text', () => {
    const color = generateColorFromString('feature-branch');
    const luminance = getLuminance(color);
    // Should be dark enough for white text
    expect(luminance).toBeLessThan(0.5);
  });
});

describe('isValidHex', () => {
  it('should accept 3-digit hex', () => {
    expect(isValidHex('#fff')).toBe(true);
    expect(isValidHex('#f00')).toBe(true);
  });

  it('should accept 6-digit hex', () => {
    expect(isValidHex('#ffffff')).toBe(true);
    expect(isValidHex('#553955')).toBe(true);
  });

  it('should accept 8-digit hex with alpha', () => {
    expect(isValidHex('#ffffffff')).toBe(true);
    expect(isValidHex('#553955cc')).toBe(true);
  });

  it('should require # prefix', () => {
    expect(isValidHex('ffffff')).toBe(false);
  });

  it('should reject invalid formats', () => {
    expect(isValidHex('#ff')).toBe(false);
    expect(isValidHex('#ffff')).toBe(false);
    expect(isValidHex('#fffff')).toBe(false);
    expect(isValidHex('#fffffff')).toBe(false);
    expect(isValidHex('invalid')).toBe(false);
  });
});
