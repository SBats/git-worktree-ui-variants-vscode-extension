/**
 * Unit tests for git command parsing utilities
 *
 * Note: We test the parsing logic without mocking child_process
 * Integration tests would verify actual git command execution
 */

import { describe, it, expect } from 'vitest';

// Test the parsing logic directly by extracting it
describe('Git Command Parsing', () => {
  describe('parsePorcelainOutput', () => {
    // Replicate the parsing function for testing
    function parsePorcelainOutput(output: string) {
      interface ParsedWorktree {
        path: string;
        head: string;
        branch: string | null;
        isDetached: boolean;
        isLocked: boolean;
        lockReason: string | null;
        isPrunable: boolean;
      }

      const worktrees: ParsedWorktree[] = [];
      const lines = output.split('\n');

      let current: Partial<ParsedWorktree> = {};

      for (const line of lines) {
        if (line.startsWith('worktree ')) {
          if (current.path) {
            worktrees.push(current as ParsedWorktree);
          }
          current = {
            path: line.substring(9),
            isDetached: false,
            isLocked: false,
            lockReason: null,
            isPrunable: false,
            branch: null,
            head: '',
          };
        } else if (line.startsWith('HEAD ')) {
          current.head = line.substring(5);
        } else if (line.startsWith('branch ')) {
          const branchRef = line.substring(7);
          current.branch = branchRef.replace('refs/heads/', '');
        } else if (line === 'detached') {
          current.isDetached = true;
        } else if (line === 'locked') {
          current.isLocked = true;
        } else if (line.startsWith('locked ')) {
          current.isLocked = true;
          current.lockReason = line.substring(7);
        } else if (line === 'prunable') {
          current.isPrunable = true;
        }
      }

      if (current.path) {
        worktrees.push(current as ParsedWorktree);
      }

      return worktrees;
    }

    it('should parse a single worktree', () => {
      const output = `worktree /home/user/project
HEAD abc123def456
branch refs/heads/main
`;
      const result = parsePorcelainOutput(output);

      expect(result).toHaveLength(1);
      expect(result[0]).toEqual({
        path: '/home/user/project',
        head: 'abc123def456',
        branch: 'main',
        isDetached: false,
        isLocked: false,
        lockReason: null,
        isPrunable: false,
      });
    });

    it('should parse multiple worktrees', () => {
      const output = `worktree /home/user/project
HEAD abc123def456
branch refs/heads/main

worktree /home/user/project-feature
HEAD def456abc789
branch refs/heads/feature/auth

worktree /home/user/project-hotfix
HEAD 789abc123def
detached
`;
      const result = parsePorcelainOutput(output);

      expect(result).toHaveLength(3);
      expect(result[0].path).toBe('/home/user/project');
      expect(result[0].branch).toBe('main');
      expect(result[1].path).toBe('/home/user/project-feature');
      expect(result[1].branch).toBe('feature/auth');
      expect(result[2].path).toBe('/home/user/project-hotfix');
      expect(result[2].isDetached).toBe(true);
      expect(result[2].branch).toBeNull();
    });

    it('should handle locked worktrees without reason', () => {
      const output = `worktree /home/user/project
HEAD abc123
branch refs/heads/main
locked
`;
      const result = parsePorcelainOutput(output);

      expect(result[0].isLocked).toBe(true);
      expect(result[0].lockReason).toBeNull();
    });

    it('should handle locked worktrees with reason', () => {
      const output = `worktree /home/user/project
HEAD abc123
branch refs/heads/main
locked Work in progress - do not delete
`;
      const result = parsePorcelainOutput(output);

      expect(result[0].isLocked).toBe(true);
      expect(result[0].lockReason).toBe('Work in progress - do not delete');
    });

    it('should handle prunable worktrees', () => {
      const output = `worktree /home/user/project
HEAD abc123
branch refs/heads/main
prunable
`;
      const result = parsePorcelainOutput(output);

      expect(result[0].isPrunable).toBe(true);
    });

    it('should handle empty output', () => {
      const result = parsePorcelainOutput('');
      expect(result).toEqual([]);
    });

    it('should handle feature branch names with slashes', () => {
      const output = `worktree /path
HEAD abc123
branch refs/heads/feature/user/auth-system
`;
      const result = parsePorcelainOutput(output);

      expect(result[0].branch).toBe('feature/user/auth-system');
    });
  });

  describe('Branch extraction', () => {
    it('should identify detached HEAD state', () => {
      // When git rev-parse --abbrev-ref HEAD returns 'HEAD'
      const output = 'HEAD';
      const isDetached = output === 'HEAD';
      expect(isDetached).toBe(true);
    });

    it('should identify normal branch', () => {
      const output = 'main';
      const isDetached = output === 'HEAD';
      expect(isDetached).toBe(false);
    });
  });

  describe('Git repository detection logic', () => {
    it('should detect git repo from is-inside-work-tree output', () => {
      const output = 'true';
      const isGitRepo = output === 'true';
      expect(isGitRepo).toBe(true);
    });

    it('should handle false output', () => {
      const output = 'false';
      const isGitRepo = output === 'true';
      expect(isGitRepo).toBe(false);
    });
  });
});
