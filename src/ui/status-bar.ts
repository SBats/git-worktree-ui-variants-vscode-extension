/**
 * Status bar management
 */

import * as vscode from 'vscode';
import { WorktreeInfo } from '../types';
import { getSettings } from '../config/settings';

/**
 * Manages the status bar item for worktree display
 */
export class StatusBarManager implements vscode.Disposable {
  private statusBarItem: vscode.StatusBarItem;

  constructor(context: vscode.ExtensionContext) {
    const settings = getSettings();

    const alignment =
      settings.statusBarAlignment === 'left'
        ? vscode.StatusBarAlignment.Left
        : vscode.StatusBarAlignment.Right;

    this.statusBarItem = vscode.window.createStatusBarItem(
      alignment,
      settings.statusBarPriority
    );

    this.statusBarItem.name = 'Git Worktree';
    this.statusBarItem.command = 'worktreeUI.showWorktrees';

    context.subscriptions.push(this.statusBarItem);
  }

  /**
   * Update the status bar with worktree information
   */
  update(info: WorktreeInfo): void {
    // Format text with icon
    const icon = info.type === 'main' ? '$(home)' : '$(git-branch)';
    this.statusBarItem.text = `${icon} ${info.name}`;

    // Create tooltip with detailed information
    const branchInfo = info.isDetached
      ? `Detached at ${info.commitHash ?? 'unknown'}`
      : info.branch ?? 'unknown branch';

    const typeLabel = info.type === 'main' ? 'Main Repository' : 'Linked Worktree';

    this.statusBarItem.tooltip = new vscode.MarkdownString(
      [
        `**Git Worktree**`,
        '',
        `**Name:** ${info.name}`,
        `**Type:** ${typeLabel}`,
        `**Branch:** ${branchInfo}`,
        `**Path:** \`${info.path}\``,
        '',
        '_Click to see all worktrees_',
      ].join('\n')
    );

    this.statusBarItem.show();
  }

  /**
   * Show loading state
   */
  showLoading(): void {
    this.statusBarItem.text = '$(sync~spin) Detecting...';
    this.statusBarItem.tooltip = 'Detecting git worktree...';
    this.statusBarItem.show();
  }

  /**
   * Hide the status bar item
   */
  hide(): void {
    this.statusBarItem.hide();
  }

  /**
   * Dispose the status bar item
   */
  dispose(): void {
    this.statusBarItem.dispose();
  }
}
