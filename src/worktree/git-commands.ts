/**
 * Git command execution utilities
 */

import * as cp from 'child_process';
import { promisify } from 'util';
import { GitCommandResult, ParsedWorktree } from '../types';

const exec = promisify(cp.exec);

/** Default timeout for git commands (5 seconds) */
const GIT_TIMEOUT = 5000;

/**
 * Execute a git command safely
 */
export async function execGit(
  args: string[],
  cwd: string
): Promise<GitCommandResult> {
  try {
    const command = `git ${args.join(' ')}`;
    const { stdout, stderr } = await exec(command, {
      cwd,
      timeout: GIT_TIMEOUT,
      encoding: 'utf8',
    });

    return {
      success: true,
      stdout: stdout.trim(),
      stderr: stderr.trim(),
    };
  } catch (error) {
    const err = error as cp.ExecException & {
      stdout?: string;
      stderr?: string;
    };
    return {
      success: false,
      stdout: err.stdout ?? '',
      stderr: err.stderr ?? err.message,
    };
  }
}

/**
 * Check if the directory is inside a git work tree
 */
export async function isInsideWorkTree(cwd: string): Promise<boolean> {
  const result = await execGit(['rev-parse', '--is-inside-work-tree'], cwd);
  return result.success && result.stdout === 'true';
}

/**
 * Get the top-level directory of the repository
 */
export async function getRepoRoot(cwd: string): Promise<string | null> {
  const result = await execGit(['rev-parse', '--show-toplevel'], cwd);
  return result.success ? result.stdout : null;
}

/**
 * Get the git directory path
 */
export async function getGitDir(cwd: string): Promise<string | null> {
  const result = await execGit(['rev-parse', '--git-dir'], cwd);
  return result.success ? result.stdout : null;
}

/**
 * Get the current branch name
 */
export async function getCurrentBranch(cwd: string): Promise<string | null> {
  const result = await execGit(['rev-parse', '--abbrev-ref', 'HEAD'], cwd);
  if (!result.success) {
    return null;
  }
  // 'HEAD' means detached state
  return result.stdout === 'HEAD' ? null : result.stdout;
}

/**
 * Get the current commit hash (short)
 */
export async function getCurrentCommit(cwd: string): Promise<string | null> {
  const result = await execGit(['rev-parse', '--short', 'HEAD'], cwd);
  return result.success ? result.stdout : null;
}

/**
 * Check if HEAD is detached
 */
export async function isDetachedHead(cwd: string): Promise<boolean> {
  const result = await execGit(
    ['symbolic-ref', '-q', 'HEAD'],
    cwd
  );
  return !result.success;
}

/**
 * Parse porcelain output from git worktree list
 */
function parsePorcelainOutput(output: string): ParsedWorktree[] {
  const worktrees: ParsedWorktree[] = [];
  const lines = output.split('\n');

  let current: Partial<ParsedWorktree> = {};

  for (const line of lines) {
    if (line.startsWith('worktree ')) {
      // Start of a new worktree entry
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
      // Extract branch name from refs/heads/...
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

  // Don't forget the last entry
  if (current.path) {
    worktrees.push(current as ParsedWorktree);
  }

  return worktrees;
}

/**
 * Get list of all worktrees
 */
export async function getWorktreeList(
  cwd: string
): Promise<ParsedWorktree[]> {
  const result = await execGit(['worktree', 'list', '--porcelain'], cwd);

  if (!result.success) {
    return [];
  }

  return parsePorcelainOutput(result.stdout);
}
