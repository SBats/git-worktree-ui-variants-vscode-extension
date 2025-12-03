/**
 * Worktree module exports
 */

export {
  WorktreeDetector,
  isGenericFolderName,
  getMeaningfulName,
} from './detector';
export {
  execGit,
  isInsideWorkTree,
  getRepoRoot,
  getGitDir,
  getCurrentBranch,
  getCurrentCommit,
  isDetachedHead,
  getWorktreeList,
} from './git-commands';
