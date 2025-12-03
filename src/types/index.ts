/**
 * Type definitions for Git Worktree UI Variants extension
 */

/**
 * Represents information about a git worktree
 */
export interface WorktreeInfo {
  /** Type of worktree: 'main' for the main repository, 'linked' for a linked worktree */
  type: 'main' | 'linked';
  /** Name of the worktree (folder name) */
  name: string;
  /** Full path to the worktree */
  path: string;
  /** Current branch name, null if detached */
  branch: string | null;
  /** Whether HEAD is detached */
  isDetached: boolean;
  /** Current commit hash (short) */
  commitHash: string | null;
}

/**
 * Parsed worktree entry from git worktree list --porcelain
 */
export interface ParsedWorktree {
  path: string;
  head: string;
  branch: string | null;
  isDetached: boolean;
  isLocked: boolean;
  lockReason: string | null;
  isPrunable: boolean;
}

/**
 * Color scheme for UI customization
 */
export interface ColorScheme {
  titleBarActiveBackground: string;
  titleBarActiveForeground: string;
  titleBarInactiveBackground: string;
  titleBarInactiveForeground: string;
  activityBarBackground: string;
  activityBarBorder: string;
}

/**
 * Extension configuration settings
 */
export interface ExtensionSettings {
  /** Enable title bar color customization */
  enableColorCustomization: boolean;
  /** Enable status bar indicator */
  enableStatusBar: boolean;
  /** Custom color mappings for worktree names */
  colorMappings: Record<string, string>;
  /** Default color for worktrees without custom mapping */
  defaultColor: string;
  /** Status bar alignment */
  statusBarAlignment: 'left' | 'right';
  /** Status bar priority */
  statusBarPriority: number;
}

/**
 * Result of git command execution
 */
export interface GitCommandResult {
  success: boolean;
  stdout: string;
  stderr: string;
}

/**
 * Worktree detection result
 */
export interface DetectionResult {
  isGitRepository: boolean;
  worktree: WorktreeInfo | null;
  error: string | null;
}
