# Git Worktree UI Variants

A VS Code/Cursor extension that provides visual differentiation between git worktrees by customizing the title bar color and displaying a status bar indicator.

## Features

- **Color-coded Title Bar**: Each worktree gets a unique background color for the title bar, making it easy to identify which window belongs to which worktree
- **Status Bar Indicator**: Clear text label showing the current worktree name with a git branch icon
- **Auto-detection**: Automatically detects if you're in a main repository or a linked worktree
- **Customizable Colors**: Configure custom colors for specific worktrees or use auto-generated colors

## Requirements

- VS Code 1.85.0 or later (or Cursor IDE)
- Git installed and available in PATH
- `window.titleBarStyle` set to `"custom"` for title bar color customization

## Installation

### From VSIX (Development)

1. Build the extension: `npm run build`
2. Package: `npm run package`
3. Install the `.vsix` file via VS Code's "Install from VSIX" command

### From Marketplace

*Coming soon*

## Usage

The extension activates automatically when you open a folder containing a `.git` file or directory.

### Commands

- **Git Worktree UI: Refresh** - Manually refresh worktree detection
- **Git Worktree UI: Show All Worktrees** - Display a list of all worktrees with option to switch
- **Git Worktree UI: Open Settings** - Open extension settings

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `worktreeUI.enableColorCustomization` | `true` | Enable title bar color customization |
| `worktreeUI.enableStatusBar` | `true` | Show worktree name in status bar |
| `worktreeUI.colorMappings` | `{}` | Custom color mappings (e.g., `{"main": "#553955"}`) |
| `worktreeUI.defaultColor` | `#553955` | Default color for unmapped worktrees |
| `worktreeUI.statusBarAlignment` | `left` | Status bar position |
| `worktreeUI.statusBarPriority` | `100` | Status bar priority (higher = closer to edge) |

### Example Configuration

```json
{
  "worktreeUI.enableColorCustomization": true,
  "worktreeUI.colorMappings": {
    "main": "#553955",
    "develop": "#295f3f",
    "feature-auth": "#1e3a5f"
  }
}
```

## How It Works

1. **Worktree Detection**: The extension checks if `.git` is a file (linked worktree) or directory (main repo)
2. **Name Extraction**: For linked worktrees, the name is extracted from the git directory path
3. **Color Generation**: Colors are either mapped from settings or generated from a hash of the worktree name
4. **UI Update**: Title bar colors and status bar are updated to reflect the current worktree

## Development

```bash
# Install dependencies
npm install

# Watch mode for development
npm run watch

# Run tests
npm test

# Build for production
npm run build

# Package extension
npm run package
```

### Project Structure

```
src/
├── extension.ts          # Entry point
├── worktree/
│   ├── detector.ts       # Worktree detection logic
│   └── git-commands.ts   # Git command execution
├── ui/
│   ├── color-manager.ts  # Title bar color customization
│   ├── color-utils.ts    # Color utilities
│   └── status-bar.ts     # Status bar management
├── config/
│   └── settings.ts       # Configuration management
└── types/
    └── index.ts          # Type definitions
```

## License

MIT
