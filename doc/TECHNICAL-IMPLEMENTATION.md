# Technical Implementation Plan

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                      extension.ts                           │
│  - Activation/Deactivation                                  │
│  - Component wiring                                         │
│  - Event subscription management                            │
└─────────────────────┬───────────────────────────────────────┘
                      │
        ┌─────────────┼─────────────┐
        │             │             │
        ▼             ▼             ▼
┌───────────┐  ┌───────────┐  ┌───────────┐
│ worktree/ │  │    ui/    │  │  config/  │
│           │  │           │  │           │
│ detector  │  │ color-mgr │  │ settings  │
│ git-cmds  │  │ status-bar│  │           │
└───────────┘  └───────────┘  └───────────┘
```

## Module Breakdown

### 1. `src/extension.ts` - Entry Point

**Responsibilities:**
- Export `activate()` and `deactivate()` functions
- Initialize all components
- Wire up event listeners
- Register commands
- Manage extension lifecycle

**Key Functions:**
```typescript
export async function activate(context: vscode.ExtensionContext): Promise<void>
export function deactivate(): void
```

### 2. `src/worktree/detector.ts` - Worktree Detection

**Responsibilities:**
- Detect if workspace is a git repository
- Determine if main repo or linked worktree
- Extract worktree name
- Provide worktree information

**Key Types:**
```typescript
interface WorktreeInfo {
  type: 'main' | 'linked';
  name: string;
  path: string;
  branch: string | null;
  isDetached: boolean;
}

interface WorktreeDetector {
  detect(): Promise<WorktreeInfo | null>;
  listAll(): Promise<WorktreeInfo[]>;
  isGitRepository(): Promise<boolean>;
}
```

**Implementation Notes:**
- Check `.git` is file (linked) or directory (main)
- Parse `.git` file content for linked worktrees
- Use `git worktree list --porcelain` for full list
- Cache results, invalidate on workspace change

### 3. `src/worktree/git-commands.ts` - Git Command Execution

**Responsibilities:**
- Execute git commands safely
- Parse git output
- Handle errors and timeouts

**Key Functions:**
```typescript
async function execGit(args: string[], cwd: string): Promise<string>
async function getWorktreeList(cwd: string): Promise<ParsedWorktree[]>
async function getRepoRoot(cwd: string): Promise<string>
async function isInsideWorkTree(cwd: string): Promise<boolean>
```

**Error Handling:**
- Timeout after 5 seconds
- Catch and wrap errors with context
- Return null/empty for non-git directories

### 4. `src/ui/color-manager.ts` - Color Customization

**Responsibilities:**
- Apply colors to title bar and related UI elements
- Generate colors from worktree names
- Respect user color mappings
- Reset colors on deactivation

**Key Types:**
```typescript
interface ColorScheme {
  titleBarActive: string;
  titleBarInactive: string;
  titleBarForeground: string;
  activityBarBorder: string;
}

interface ColorManager {
  applyColors(worktreeName: string): Promise<void>;
  resetColors(): Promise<void>;
  generateColor(name: string): string;
}
```

**Color Generation Algorithm:**
1. Hash worktree name to number
2. Map to hue (0-360)
3. Fixed saturation: 65%
4. Fixed lightness: 40%
5. Convert HSL to Hex

### 5. `src/ui/status-bar.ts` - Status Bar Management

**Responsibilities:**
- Create and manage status bar item
- Update text and tooltip
- Handle click actions
- Dispose properly

**Key Functions:**
```typescript
class StatusBarManager implements vscode.Disposable {
  constructor(context: vscode.ExtensionContext);
  update(info: WorktreeInfo): void;
  showLoading(): void;
  hide(): void;
  dispose(): void;
}
```

### 6. `src/ui/color-utils.ts` - Color Utilities

**Responsibilities:**
- HSL to Hex conversion
- String to hash function
- Contrast calculation
- Color manipulation

**Key Functions:**
```typescript
function hslToHex(h: number, s: number, l: number): string;
function stringToHash(str: string): number;
function ensureContrast(background: string, foreground: string): string;
function adjustAlpha(color: string, alpha: number): string;
```

### 7. `src/config/settings.ts` - Configuration Management

**Responsibilities:**
- Read extension settings
- Provide typed access to configuration
- Listen for configuration changes

**Key Types:**
```typescript
interface ExtensionSettings {
  enableColorCustomization: boolean;
  enableStatusBar: boolean;
  colorMappings: Record<string, string>;
  defaultColor: string;
}

function getSettings(): ExtensionSettings;
function onSettingsChange(callback: () => void): vscode.Disposable;
```

## Data Flow

### Activation Flow
```
1. VS Code triggers activation (workspaceContains:.git)
2. extension.ts:activate() called
3. Initialize WorktreeDetector
4. Detect current worktree
5. Initialize ColorManager with worktree info
6. Apply colors to workspace
7. Initialize StatusBarManager
8. Update status bar with worktree info
9. Register commands
10. Set up event listeners
```

### Worktree Detection Flow
```
1. Get workspace folder path
2. Check if .git exists
3. If .git is file:
   a. Read content
   b. Parse gitdir path
   c. Extract worktree name from path
   d. Return type: 'linked'
4. If .git is directory:
   a. Get folder name as worktree name
   b. Return type: 'main'
5. Get current branch via git
6. Return WorktreeInfo
```

### Color Application Flow
```
1. Receive worktree name
2. Check user color mappings
3. If mapping exists, use mapped color
4. Else, generate color from name hash
5. Create color scheme object
6. Get workbench configuration
7. Update colorCustomizations
8. VS Code applies changes
```

## File Structure

```
src/
├── extension.ts
├── worktree/
│   ├── index.ts
│   ├── detector.ts
│   ├── git-commands.ts
│   └── types.ts
├── ui/
│   ├── index.ts
│   ├── color-manager.ts
│   ├── color-utils.ts
│   └── status-bar.ts
├── config/
│   ├── index.ts
│   └── settings.ts
└── types/
    ├── index.ts
    └── git.d.ts
```

## Error Handling Strategy

### Levels
1. **Git Command Errors**: Log and return null/empty
2. **Detection Errors**: Show notification, fall back to "unknown"
3. **Color Application Errors**: Log warning, skip color customization
4. **Status Bar Errors**: Log error, hide status bar

### Error Messages
- User-facing: Clear, actionable messages
- Logs: Detailed technical information
- Never expose internal paths or sensitive data

## Testing Strategy

### Unit Tests
- `worktree/detector.test.ts`: Mock file system
- `worktree/git-commands.test.ts`: Mock child_process
- `ui/color-utils.test.ts`: Pure function tests
- `config/settings.test.ts`: Mock VS Code API

### Integration Tests
- Full activation flow
- Command execution
- Configuration changes

### Manual Testing Checklist
- [ ] Main repository detection
- [ ] Linked worktree detection
- [ ] Multiple worktrees
- [ ] No git repository
- [ ] Detached HEAD state
- [ ] Color customization applied
- [ ] Status bar shows correctly
- [ ] Settings changes reflect
- [ ] Extension disable/enable

## Performance Considerations

### Startup Optimization
- Defer git commands until needed
- Cache worktree info
- Async operations only

### Memory Management
- Dispose all subscriptions
- Clear caches on workspace change
- Avoid holding large objects

### Event Handling
- Debounce frequent events
- Skip redundant updates
- Use specific event filters

## Security Considerations

- Sanitize git command arguments
- Don't expose file paths in error messages
- Validate color input formats
- Use parameterized commands (no shell injection)
