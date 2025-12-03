/**
 * Unit tests for worktree detector utilities
 */

import { describe, it, expect } from 'vitest';
import {
  isGenericFolderName,
  getMeaningfulName,
} from '../src/worktree/detector';

describe('isGenericFolderName', () => {
  it('should return true for "src"', () => {
    expect(isGenericFolderName('src')).toBe(true);
  });

  it('should return true for "src1", "src2", etc.', () => {
    expect(isGenericFolderName('src1')).toBe(true);
    expect(isGenericFolderName('src2')).toBe(true);
    expect(isGenericFolderName('src10')).toBe(true);
    expect(isGenericFolderName('src99')).toBe(true);
  });

  it('should return false for meaningful folder names', () => {
    expect(isGenericFolderName('main')).toBe(false);
    expect(isGenericFolderName('feature-auth')).toBe(false);
    expect(isGenericFolderName('apollo-cache-cleanup')).toBe(false);
    expect(isGenericFolderName('root')).toBe(false);
  });

  it('should return false for src-like but different names', () => {
    expect(isGenericFolderName('src-main')).toBe(false);
    expect(isGenericFolderName('source')).toBe(false);
    expect(isGenericFolderName('srcs')).toBe(false);
    expect(isGenericFolderName('my-src')).toBe(false);
    expect(isGenericFolderName('src1a')).toBe(false);
  });

  it('should return false for empty string', () => {
    expect(isGenericFolderName('')).toBe(false);
  });
});

describe('getMeaningfulName', () => {
  it('should return parent folder for "src" folders', () => {
    expect(getMeaningfulName('/world/trees/apollo-cache-cleanup/src')).toBe(
      'apollo-cache-cleanup'
    );
    expect(getMeaningfulName('/world/trees/root/src')).toBe('root');
    expect(getMeaningfulName('/world/trees/feature-auth/src')).toBe(
      'feature-auth'
    );
  });

  it('should return parent folder for "src1", "src2" folders', () => {
    expect(getMeaningfulName('/world/trees/feature-b/src1')).toBe('feature-b');
    expect(getMeaningfulName('/world/trees/feature-b/src2')).toBe('feature-b');
  });

  it('should return folder name for non-generic folders', () => {
    expect(getMeaningfulName('/projects/my-project')).toBe('my-project');
    expect(getMeaningfulName('/home/user/repos/main-repo')).toBe('main-repo');
  });

  // Note: Windows path handling is platform-dependent
  // On Windows, path.sep is '\\' and it would work correctly
  // This test is skipped as it's platform-specific

  it('should return folder name if parent is root-level', () => {
    // Edge case: if src is directly under root
    expect(getMeaningfulName('/src')).toBe('src');
  });

  it('should handle paths without leading slash', () => {
    expect(getMeaningfulName('trees/apollo/src')).toBe('apollo');
    expect(getMeaningfulName('trees/main/my-project')).toBe('my-project');
  });

  it('should handle real-world monorepo paths', () => {
    expect(
      getMeaningfulName('/Users/simonbats/world/trees/apollo-cache-cleanup/src')
    ).toBe('apollo-cache-cleanup');
    expect(
      getMeaningfulName('/Users/simonbats/world/trees/root/src')
    ).toBe('root');
  });
});
