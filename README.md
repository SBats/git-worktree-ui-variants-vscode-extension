# Git Worktree UI Variants

[![VS Code Marketplace](https://img.shields.io/visual-studio-marketplace/v/simonbats.git-worktree-ui-variants?label=VS%20Code%20Marketplace)](https://marketplace.visualstudio.com/items?itemName=simonbats.git-worktree-ui-variants)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A VS Code/Cursor extension that provides visual differentiation between git worktrees by customizing the title bar color and displaying a status bar indicator.

**Never confuse your worktrees again!** Each worktree gets its own unique color, making it instantly clear which branch you're working on.

## Features

- **Color-coded Title Bar**: Each worktree gets a unique background color for the title bar, making it easy to identify which window belongs to which worktree
- **Status Bar Indicator**: Clear text label showing the current worktree name with a git branch icon
- **Auto-detection**: Automatically detects if you're in a main repository or a linked worktree
- **Customizable Colors**: Configure custom colors for specific worktrees or use auto-generated colors
- **Smart Naming**: Automatically uses meaningful folder names (handles monorepo structures with generic `src` folders)

## Screenshots

*Coming soon - screenshots showing different worktrees with different title bar colors*

## Requirements

- VS Code 1.85.0 or later (or Cursor IDE)
- Git installed and available in PATH
- `window.titleBarStyle` set to `"custom"` for title bar color customization

## Installation

### From VS Code Marketplace

1. Open VS Code
2. Go to Extensions (Ctrl+Shift+X / Cmd+Shift+X)
3. Search for "Git Worktree UI Variants"
4. Click Install

### From VSIX File

1. Download the `.vsix` file from [Releases](https://github.com/simonbats/git-worktree-ui-variants/releases)
2. In VS Code, open Command Palette (Ctrl+Shift+P / Cmd+Shift+P)
3. Run "Extensions: Install from VSIX..."
4. Select the downloaded file

## Usage

The extension activates automatically when you open a folder containing a git repository.

### Commands

Open Command Palette (Ctrl+Shift+P / Cmd+Shift+P) and type:

| Command | Description |
|---------|-------------|
| `Git Worktree UI: Refresh Worktree Status` | Manually refresh worktree detection |
| `Git Worktree UI: Show All Worktrees` | Display a list of all worktrees |
| `Git Worktree UI: Open Settings` | Open extension settings |

## Configuration

Configure the extension in your VS Code settings:

| Setting | Default | Description |
|---------|---------|-------------|
| `worktreeUI.enableColorCustomization` | `true` | Enable title bar color customization |
| `worktreeUI.enableStatusBar` | `true` | Show worktree name in status bar |
| `worktreeUI.colorMappings` | `{}` | Custom color mappings for worktree names |
| `worktreeUI.defaultColor` | `#553955` | Default color for unmapped worktrees |
| `worktreeUI.statusBarAlignment` | `left` | Status bar position (`left` or `right`) |
| `worktreeUI.statusBarPriority` | `100` | Status bar priority (higher = closer to edge) |

### Example Configuration

```json
{
  "worktreeUI.enableColorCustomization": true,
  "worktreeUI.colorMappings": {
    "main": "#553955",
    "develop": "#295f3f",
    "feature-auth": "#1e3a5f",
    "hotfix": "#8b0000"
  },
  "worktreeUI.statusBarAlignment": "left"
}
```

### Color Format

Colors must be valid hex colors:
- 3 digits: `#RGB` (e.g., `#f00`)
- 6 digits: `#RRGGBB` (e.g., `#ff0000`)
- 8 digits: `#RRGGBBAA` (e.g., `#ff0000cc` for transparency)

## How It Works

1. **Worktree Detection**: The extension checks if `.git` is a file (linked worktree) or directory (main repo)
2. **Name Extraction**: Extracts a meaningful name from the worktree path (handles monorepo `src` folder patterns)
3. **Color Assignment**: Uses your custom color mapping or generates a consistent color from the worktree name
4. **UI Update**: Applies the color to the title bar and updates the status bar indicator

## Supported Structures

The extension works with various git worktree setups:

```
# Standard worktrees
~/projects/my-repo/           # main worktree
~/projects/my-repo-feature/   # linked worktree

# Monorepo with src folders
~/trees/main/src/             # detected as "main"
~/trees/feature-auth/src/     # detected as "feature-auth"
~/trees/bugfix/src2/          # detected as "bugfix"
```

## Known Limitations

- Title bar color customization requires `window.titleBarStyle: "custom"` in VS Code settings
- Color changes take effect immediately but may require window focus change to be visible
- On some systems, inactive window title bar colors may appear slightly different

## Development

```bash
# Clone the repository
git clone https://github.com/simonbats/git-worktree-ui-variants.git
cd git-worktree-ui-variants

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

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for a list of changes.

---

**Enjoy!** If you find this extension useful, please consider giving it a star on [GitHub](https://github.com/simonbats/git-worktree-ui-variants).
