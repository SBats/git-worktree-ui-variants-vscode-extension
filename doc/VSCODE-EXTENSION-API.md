# VS Code Extension API Reference

This document covers the VS Code APIs relevant to the Git Worktree UI Variants extension.

## 1. Title Bar Color Customization

### Available Color Properties

VS Code allows customization of title bar colors through `workbench.colorCustomizations`:

| Property | Description |
|----------|-------------|
| `titleBar.activeBackground` | Title bar background when window is focused |
| `titleBar.activeForeground` | Title bar text when window is focused |
| `titleBar.inactiveBackground` | Title bar background when window is unfocused |
| `titleBar.inactiveForeground` | Title bar text when window is unfocused |
| `titleBar.border` | Border between title bar and editor |

### Related UI Elements

For visual consistency, also customize:

| Property | Description |
|----------|-------------|
| `activityBar.background` | Activity bar background |
| `activityBar.activeBorder` | Active item border in activity bar |
| `statusBar.background` | Status bar background |
| `statusBar.foreground` | Status bar text color |

### Color Format

Supported formats:
- `#RGB` - 3-digit hex
- `#RRGGBB` - 6-digit hex
- `#RRGGBBAA` - 8-digit hex with alpha

### Important Requirements

1. **Custom Title Bar Style**: Users must have `"window.titleBarStyle": "custom"` for title bar colors to work
2. **Platform Limitations**: Window border colors only work on macOS and Linux
3. **Theme Override**: These settings override the current theme

### Programmatic Update

```typescript
import * as vscode from 'vscode';

async function updateTitleBarColor(color: string): Promise<void> {
  const config = vscode.workspace.getConfiguration('workbench');

  const colorCustomizations = {
    'titleBar.activeBackground': color,
    'titleBar.activeForeground': '#ffffff',
    'titleBar.inactiveBackground': color + 'cc', // 80% opacity
    'titleBar.inactiveForeground': '#ffffffcc'
  };

  await config.update(
    'colorCustomizations',
    colorCustomizations,
    vscode.ConfigurationTarget.Workspace
  );
}
```

## 2. Status Bar API

### Creating a Status Bar Item

```typescript
const statusBarItem = vscode.window.createStatusBarItem(
  vscode.StatusBarAlignment.Left,  // or Right
  100  // priority: higher = closer to edge
);
```

### Status Bar Item Properties

| Property | Type | Description |
|----------|------|-------------|
| `text` | string | Display text, supports `$(icon)` syntax |
| `tooltip` | string \| MarkdownString | Hover tooltip |
| `color` | string \| ThemeColor | Text color |
| `backgroundColor` | ThemeColor | Background (error/warning only) |
| `command` | string \| Command | Click action |
| `accessibilityInformation` | object | Screen reader info |
| `name` | string | Identifier for "Hide" menu |

### Built-in Icons

Use `$(icon-name)` syntax in text:
- `$(git-branch)` - Git branch icon
- `$(git-commit)` - Git commit icon
- `$(folder)` - Folder icon
- `$(sync~spin)` - Spinning sync icon (for loading)
- `$(alert)` - Alert icon
- `$(check)` - Checkmark icon

### Example Implementation

```typescript
export class WorktreeStatusBar {
  private statusBarItem: vscode.StatusBarItem;

  constructor() {
    this.statusBarItem = vscode.window.createStatusBarItem(
      vscode.StatusBarAlignment.Left,
      100
    );
    this.statusBarItem.name = 'Git Worktree';
    this.statusBarItem.command = 'worktreeUI.showWorktrees';
  }

  update(worktreeName: string): void {
    this.statusBarItem.text = `$(git-branch) ${worktreeName}`;
    this.statusBarItem.tooltip = new vscode.MarkdownString(
      `**Git Worktree**\n\nCurrent: ${worktreeName}\n\n_Click to see all worktrees_`
    );
    this.statusBarItem.show();
  }

  dispose(): void {
    this.statusBarItem.dispose();
  }
}
```

## 3. Configuration API

### Defining Extension Settings

In `package.json`:

```json
{
  "contributes": {
    "configuration": {
      "title": "Git Worktree UI",
      "properties": {
        "worktreeUI.enableColorCustomization": {
          "type": "boolean",
          "default": true,
          "description": "Enable title bar color customization"
        },
        "worktreeUI.colorMappings": {
          "type": "object",
          "default": {},
          "description": "Custom color mappings for worktree names"
        }
      }
    }
  }
}
```

### Reading Configuration

```typescript
function getSettings(): ExtensionSettings {
  const config = vscode.workspace.getConfiguration('worktreeUI');

  return {
    enableColorCustomization: config.get<boolean>('enableColorCustomization', true),
    colorMappings: config.get<Record<string, string>>('colorMappings', {}),
    showStatusBar: config.get<boolean>('showStatusBar', true)
  };
}
```

### Listening to Configuration Changes

```typescript
context.subscriptions.push(
  vscode.workspace.onDidChangeConfiguration(event => {
    if (event.affectsConfiguration('worktreeUI')) {
      // Re-read settings and update UI
      refreshUI();
    }
  })
);
```

## 4. Activation Events

### Recommended Events for This Extension

```json
{
  "activationEvents": [
    "workspaceContains:.git"
  ]
}
```

| Event | When Triggered |
|-------|----------------|
| `workspaceContains:.git` | Folder contains .git file/directory |
| `onCommand:*` | Auto-registered for declared commands |
| `onStartupFinished` | After VS Code fully starts |

### Activation Best Practices

- Avoid `*` - activates on every VS Code start
- Use specific events for performance
- Commands auto-activate since VS Code 1.74+
- Keep activation code lightweight

## 5. Git Extension API

### Accessing the Git API

```typescript
import { GitExtension, API as GitAPI } from './types/git';

function getGitAPI(): GitAPI | undefined {
  const gitExtension = vscode.extensions.getExtension<GitExtension>('vscode.git');

  if (!gitExtension) {
    return undefined;
  }

  if (!gitExtension.isActive) {
    return undefined;
  }

  return gitExtension.exports.getAPI(1);
}
```

### Git API Capabilities

- Get repository information
- Access branch/HEAD state
- Watch for repository changes

**Note**: VS Code's Git API doesn't have native worktree support. Use `child_process` for worktree-specific commands.

## 6. Child Process for Git Commands

### Executing Git Commands

```typescript
import * as cp from 'child_process';
import { promisify } from 'util';

const exec = promisify(cp.exec);

async function getWorktreeList(cwd: string): Promise<string> {
  const { stdout } = await exec('git worktree list --porcelain', {
    cwd,
    timeout: 5000
  });
  return stdout;
}
```

### Important Git Commands

| Command | Purpose |
|---------|---------|
| `git worktree list --porcelain` | List all worktrees (machine-readable) |
| `git rev-parse --show-toplevel` | Get repository root path |
| `git rev-parse --git-dir` | Get .git directory path |
| `git rev-parse --is-inside-work-tree` | Check if in a git repo |

## 7. Extension Context and Disposables

### Managing Subscriptions

```typescript
export function activate(context: vscode.ExtensionContext) {
  // Register commands
  context.subscriptions.push(
    vscode.commands.registerCommand('worktreeUI.refresh', handleRefresh)
  );

  // Register status bar
  const statusBar = new WorktreeStatusBar();
  context.subscriptions.push(statusBar);

  // Register event listeners
  context.subscriptions.push(
    vscode.workspace.onDidChangeWorkspaceFolders(handleWorkspaceChange)
  );
}

export function deactivate() {
  // Cleanup is automatic for items in subscriptions
  // Additional cleanup if needed
}
```

### Extension Storage

```typescript
// Per-workspace state
context.workspaceState.update('lastWorktree', worktreeName);
const last = context.workspaceState.get<string>('lastWorktree');

// Global state (across workspaces)
context.globalState.update('colorHistory', colors);
```

## 8. Output Channel for Logging

```typescript
const outputChannel = vscode.window.createOutputChannel('Git Worktree UI');

function log(message: string): void {
  const timestamp = new Date().toISOString();
  outputChannel.appendLine(`[${timestamp}] ${message}`);
}

// Register for cleanup
context.subscriptions.push(outputChannel);
```

## 9. Quick Pick for User Interaction

```typescript
async function showWorktreeQuickPick(worktrees: WorktreeInfo[]): Promise<void> {
  const items = worktrees.map(wt => ({
    label: `$(git-branch) ${wt.name}`,
    description: wt.branch,
    detail: wt.path,
    worktree: wt
  }));

  const selected = await vscode.window.showQuickPick(items, {
    placeHolder: 'Select a worktree to open',
    matchOnDescription: true,
    matchOnDetail: true
  });

  if (selected) {
    const uri = vscode.Uri.file(selected.worktree.path);
    await vscode.commands.executeCommand('vscode.openFolder', uri, true);
  }
}
```

## 10. File System Operations

### Reading .git File (for worktree detection)

```typescript
import * as fs from 'fs/promises';
import * as path from 'path';

async function isLinkedWorktree(workspacePath: string): Promise<boolean> {
  const gitPath = path.join(workspacePath, '.git');

  try {
    const stat = await fs.stat(gitPath);
    return stat.isFile(); // File = linked worktree, Directory = main repo
  } catch {
    return false; // .git doesn't exist
  }
}

async function getWorktreeNameFromGitFile(workspacePath: string): Promise<string | null> {
  const gitPath = path.join(workspacePath, '.git');

  try {
    const content = await fs.readFile(gitPath, 'utf8');
    // Format: "gitdir: /path/to/main/.git/worktrees/worktree-name"
    const match = content.match(/gitdir:\s*(.+)/);
    if (match) {
      const gitDir = match[1].trim();
      // Extract worktree name from path
      const parts = gitDir.split('/');
      const worktreesIndex = parts.indexOf('worktrees');
      if (worktreesIndex !== -1 && parts[worktreesIndex + 1]) {
        return parts[worktreesIndex + 1];
      }
    }
  } catch {
    // File doesn't exist or isn't readable
  }

  return null;
}
```
