/**
 * Git Worktree UI Variants Extension
 *
 * Customizes VS Code/Cursor header color and displays status bar indicator
 * based on the current git worktree.
 */

import * as vscode from 'vscode';
import { WorktreeDetector } from './worktree/detector';
import { ColorManager } from './ui/color-manager';
import { StatusBarManager } from './ui/status-bar';
import { getSettings, onSettingsChange } from './config/settings';
import { WorktreeInfo } from './types';

/** Output channel for extension logging */
let outputChannel: vscode.OutputChannel;

/** Core extension components */
let worktreeDetector: WorktreeDetector;
let colorManager: ColorManager;
let statusBarManager: StatusBarManager;

/**
 * Log a message to the output channel
 */
function log(message: string): void {
  const timestamp = new Date().toISOString();
  outputChannel.appendLine(`[${timestamp}] ${message}`);
}

/**
 * Update the UI based on current worktree detection
 */
async function updateUI(): Promise<void> {
  const settings = getSettings();
  const result = await worktreeDetector.detect();

  if (!result.isGitRepository) {
    log('Not a git repository, hiding UI elements');
    statusBarManager.hide();
    return;
  }

  if (result.error) {
    log(`Detection error: ${result.error}`);
    vscode.window.showWarningMessage(`Git Worktree UI: ${result.error}`);
    return;
  }

  const worktree = result.worktree;
  if (!worktree) {
    log('No worktree detected');
    statusBarManager.hide();
    return;
  }

  log(`Detected worktree: ${worktree.name} (${worktree.type})`);

  // Update status bar
  if (settings.enableStatusBar) {
    statusBarManager.update(worktree);
  } else {
    statusBarManager.hide();
  }

  // Update colors
  if (settings.enableColorCustomization) {
    await colorManager.applyColors(worktree.name);
  }
}

/**
 * Register all extension commands
 */
function registerCommands(context: vscode.ExtensionContext): void {
  // Refresh command
  context.subscriptions.push(
    vscode.commands.registerCommand('worktreeUI.refresh', async () => {
      log('Manual refresh triggered');
      await updateUI();
      vscode.window.showInformationMessage('Git Worktree UI: Refreshed');
    })
  );

  // Show all worktrees command
  context.subscriptions.push(
    vscode.commands.registerCommand('worktreeUI.showWorktrees', async () => {
      log('Show worktrees command triggered');
      await showWorktreePicker();
    })
  );

  // Open settings command
  context.subscriptions.push(
    vscode.commands.registerCommand('worktreeUI.openSettings', () => {
      vscode.commands.executeCommand(
        'workbench.action.openSettings',
        '@ext:simonbats.git-worktree-ui-variants'
      );
    })
  );
}

/**
 * Show quick pick with all available worktrees
 */
async function showWorktreePicker(): Promise<void> {
  const worktrees = await worktreeDetector.listAll();

  if (worktrees.length === 0) {
    vscode.window.showInformationMessage('No worktrees found');
    return;
  }

  const items = worktrees.map((wt: WorktreeInfo) => ({
    label: `$(git-branch) ${wt.name}`,
    description: wt.branch ?? 'detached',
    detail: wt.path,
    worktree: wt,
  }));

  const selected = await vscode.window.showQuickPick(items, {
    placeHolder: 'Select a worktree to open',
    matchOnDescription: true,
    matchOnDetail: true,
  });

  if (selected) {
    const uri = vscode.Uri.file(selected.worktree.path);
    await vscode.commands.executeCommand('vscode.openFolder', uri, true);
  }
}

/**
 * Set up event listeners
 */
function setupEventListeners(context: vscode.ExtensionContext): void {
  // Configuration changes
  context.subscriptions.push(
    onSettingsChange(async () => {
      log('Settings changed, updating UI');
      await updateUI();
    })
  );

  // Workspace folder changes
  context.subscriptions.push(
    vscode.workspace.onDidChangeWorkspaceFolders(async () => {
      log('Workspace folders changed, updating UI');
      await updateUI();
    })
  );
}

/**
 * Extension activation entry point
 */
export async function activate(
  context: vscode.ExtensionContext
): Promise<void> {
  // Initialize output channel
  outputChannel = vscode.window.createOutputChannel('Git Worktree UI');
  context.subscriptions.push(outputChannel);

  log('Activating Git Worktree UI Variants extension');

  // Get workspace path
  const workspaceFolders = vscode.workspace.workspaceFolders;
  if (!workspaceFolders || workspaceFolders.length === 0) {
    log('No workspace folder open');
    return;
  }

  const workspacePath = workspaceFolders[0].uri.fsPath;
  log(`Workspace path: ${workspacePath}`);

  // Initialize components
  worktreeDetector = new WorktreeDetector(workspacePath);
  colorManager = new ColorManager();
  statusBarManager = new StatusBarManager(context);

  // Register disposables
  context.subscriptions.push(statusBarManager);

  // Register commands
  registerCommands(context);

  // Set up event listeners
  setupEventListeners(context);

  // Initial UI update
  await updateUI();

  log('Extension activated successfully');
}

/**
 * Extension deactivation entry point
 */
export function deactivate(): void {
  outputChannel?.appendLine('Deactivating Git Worktree UI Variants extension');

  // Reset colors to default
  colorManager?.resetColors();
}
