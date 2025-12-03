/**
 * Worktree detection logic
 */

import * as fs from 'fs/promises';
import * as path from 'path';
import { DetectionResult, WorktreeInfo } from '../types';
import {
  isInsideWorkTree,
  getCurrentBranch,
  getCurrentCommit,
  isDetachedHead,
  getWorktreeList,
} from './git-commands';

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
    const gitPath = path.join(this.workspacePath, '.git');

    // Check if .git is a file (linked worktree) or directory (main repo)
    const stat = await fs.stat(gitPath);
    const isLinked = stat.isFile();

    // Get worktree name
    let name: string;
    if (isLinked) {
      name = await this.getLinkedWorktreeName(gitPath);
    } else {
      // Main repo - use folder name
      name = path.basename(this.workspacePath);
    }

    // Get branch and commit info
    const [branch, commitHash, detached] = await Promise.all([
      getCurrentBranch(this.workspacePath),
      getCurrentCommit(this.workspacePath),
      isDetachedHead(this.workspacePath),
    ]);

    return {
      type: isLinked ? 'linked' : 'main',
      name,
      path: this.workspacePath,
      branch,
      isDetached: detached,
      commitHash,
    };
  }

  /**
   * Extract worktree name from .git file content
   */
  private async getLinkedWorktreeName(gitFilePath: string): Promise<string> {
    const content = await fs.readFile(gitFilePath, 'utf8');

    // Format: "gitdir: /path/to/main/.git/worktrees/worktree-name"
    const match = content.match(/gitdir:\s*(.+)/);

    if (match) {
      const gitDir = match[1].trim();
      const parts = gitDir.split(path.sep);

      // Find the worktree name after "worktrees" in the path
      const worktreesIndex = parts.indexOf('worktrees');
      if (worktreesIndex !== -1 && parts[worktreesIndex + 1]) {
        return parts[worktreesIndex + 1];
      }
    }

    // Fallback to folder name
    return path.basename(this.workspacePath);
  }

  /**
   * List all worktrees in the repository
   */
  async listAll(): Promise<WorktreeInfo[]> {
    const parsedWorktrees = await getWorktreeList(this.workspacePath);

    // First worktree in the list is always the main one
    return parsedWorktrees.map((wt, index) => ({
      type: index === 0 ? 'main' : 'linked',
      name: path.basename(wt.path),
      path: wt.path,
      branch: wt.branch,
      isDetached: wt.isDetached,
      commitHash: wt.head.substring(0, 7),
    }));
  }
}
