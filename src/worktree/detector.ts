/**
 * Worktree detection logic
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { DetectionResult, WorktreeInfo } from '../types';
import {
  isInsideWorkTree,
  getRepoRoot,
  getCurrentBranch,
  getCurrentCommit,
  isDetachedHead,
  getWorktreeList,
} from './git-commands';

/**
 * Pattern to match generic worktree folder names like "src", "src1", "src2", etc.
 * These names are not meaningful and we should use the parent folder name instead.
 */
const GENERIC_FOLDER_PATTERN = /^src\d*$/;

/**
 * Check if a folder name is generic (not meaningful for identification)
 */
export function isGenericFolderName(folderName: string): boolean {
  return GENERIC_FOLDER_PATTERN.test(folderName);
}

/**
 * Get a meaningful name from a workspace path.
 * If the folder name is generic (like "src"), use the parent folder name.
 */
export function getMeaningfulName(workspacePath: string): string {
  const folderName = path.basename(workspacePath);

  if (isGenericFolderName(folderName)) {
    const parentPath = path.dirname(workspacePath);
    const parentName = path.basename(parentPath);
    // Avoid returning empty or root-level names
    if (parentName && parentName !== '.' && parentName !== '/') {
      return parentName;
    }
  }

  return folderName;
}

/**
 * Detects git worktrees and provides worktree information
 */
export class WorktreeDetector {
  private workspacePath: string;
  private cachedResult: DetectionResult | null = null;

  constructor(workspacePath: string) {
    this.workspacePath = workspacePath;
  }

  /**
   * Clear the cached detection result
   */
  clearCache(): void {
    this.cachedResult = null;
  }

  /**
   * Detect the current worktree
   */
  async detect(): Promise<DetectionResult> {
    // Return cached result if available
    if (this.cachedResult) {
      return this.cachedResult;
    }

    try {
      // Check if this is a git repository
      const isGitRepo = await isInsideWorkTree(this.workspacePath);

      if (!isGitRepo) {
        return {
          isGitRepository: false,
          worktree: null,
          error: null,
        };
      }

      // Detect worktree type and info
      const worktree = await this.detectWorktreeInfo();

      const result: DetectionResult = {
        isGitRepository: true,
        worktree,
        error: null,
      };

      this.cachedResult = result;
      return result;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      return {
        isGitRepository: false,
        worktree: null,
        error: message,
      };
    }
  }

  /**
   * Detect worktree information
   */
  private async detectWorktreeInfo(): Promise<WorktreeInfo> {
    // Get the actual git repository root (handles subfolders)
    const repoRoot = await getRepoRoot(this.workspacePath);
    if (!repoRoot) {
      throw new Error('Could not determine git repository root');
    }

    const gitPath = path.join(repoRoot, '.git');

    // Check if .git is a file (linked worktree) or directory (main repo)
    const stat = await fs.stat(gitPath);
    const isLinked = stat.isFile();

    // Get worktree name - use meaningful name from repo root (parent folder if "src")
    const name = getMeaningfulName(repoRoot);

    // Get branch and commit info
    const [branch, commitHash, detached] = await Promise.all([
      getCurrentBranch(this.workspacePath),
      getCurrentCommit(this.workspacePath),
      isDetachedHead(this.workspacePath),
    ]);

    return {
      type: isLinked ? 'linked' : 'main',
      name,
      path: repoRoot,
      branch,
      isDetached: detached,
      commitHash,
    };
  }

  /**
   * List all worktrees in the repository
   */
  async listAll(): Promise<WorktreeInfo[]> {
    const parsedWorktrees = await getWorktreeList(this.workspacePath);

    // First worktree in the list is always the main one
    return parsedWorktrees.map((wt, index) => ({
      type: index === 0 ? 'main' : 'linked',
      name: getMeaningfulName(wt.path),
      path: wt.path,
      branch: wt.branch,
      isDetached: wt.isDetached,
      commitHash: wt.head.substring(0, 7),
    }));
  }
}
