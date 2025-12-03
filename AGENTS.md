# Agent Guidelines for Git Worktree UI Variants

This file provides guidance for AI coding agents (Codex, Claude, Cursor AI, etc.) working on this VS Code extension project.

## Project Summary
A VS Code/Cursor extension that provides visual differentiation between git worktrees by:
1. Changing the title bar color based on the active worktree
2. Displaying the worktree name in the status bar

## Code Quality Standards

### Must Follow
- TypeScript strict mode compliance
- No `any` types without explicit justification
- All public functions must have JSDoc comments
- Error handling for all async operations
- Disposable pattern for VS Code subscriptions

### File Structure
```
/
├── src/                    # Source code
│   ├── extension.ts        # Entry point
│   ├── worktree/           # Git worktree logic
│   ├── ui/                 # UI components
│   ├── config/             # Configuration
│   └── types/              # Type definitions
├── test/                   # Test files
├── doc/                    # Documentation
├── .vscode/                # VS Code settings
└── package.json            # Extension manifest
```

### Patterns to Use
```typescript
// Disposable registration
context.subscriptions.push(
  vscode.commands.registerCommand('extension.command', handler)
);

// Configuration reading
const config = vscode.workspace.getConfiguration('worktreeUI');
const value = config.get<string>('settingName', 'default');

// Status bar item
const item = vscode.window.createStatusBarItem(
  vscode.StatusBarAlignment.Left,
  100
);
item.text = '$(git-branch) worktree-name';
item.show();

// Workspace settings update
await vscode.workspace.getConfiguration('workbench').update(
  'colorCustomizations',
  colorObject,
  vscode.ConfigurationTarget.Workspace
);
```

### Anti-patterns to Avoid
- Don't use `*` activation event alone
- Don't block activation with heavy operations
- Don't store state in global variables
- Don't use synchronous file/process operations
- Don't catch errors without logging or re-throwing

## Git Worktree Detection Logic

### Main Repository Detection
```typescript
// .git is a directory
const gitPath = path.join(workspacePath, '.git');
const stat = await fs.stat(gitPath);
if (stat.isDirectory()) {
  // This is the main repository
}
```

### Linked Worktree Detection
```typescript
// .git is a file containing "gitdir: /path/to/.git/worktrees/name"
const gitPath = path.join(workspacePath, '.git');
const stat = await fs.stat(gitPath);
if (stat.isFile()) {
  const content = await fs.readFile(gitPath, 'utf8');
  // Parse gitdir path to extract worktree name
}
```

### Git Commands Used
```bash
git worktree list --porcelain    # List all worktrees
git rev-parse --show-toplevel    # Get repository root
git rev-parse --git-dir          # Get .git directory path
```

## Testing Guidelines

### Unit Tests
- Test worktree detection with mock file system
- Test color generation algorithms
- Test configuration parsing

### Integration Tests
- Test full activation flow
- Test command execution
- Test configuration change handling

### Test File Naming
- Unit tests: `*.test.ts`
- Integration tests: `*.integration.test.ts`

## Documentation Requirements
- Update `doc/` files when architecture changes
- Keep `README.md` in sync with features
- Document breaking changes in `CHANGELOG.md`

## Commit Message Format
```
type(scope): description

[optional body]

[optional footer]
```

Types: feat, fix, docs, refactor, test, chore, style
Scopes: worktree, ui, config, test, build
