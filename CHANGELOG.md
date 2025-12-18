# Changelog

All notable changes to the "Git Worktree UI Variants" extension will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.0] - 2024-12-03

### Added

- Initial release of Git Worktree UI Variants extension
- Automatic detection of git worktrees (main repository vs linked worktrees)
- Title bar color customization based on worktree name
- Status bar indicator showing current worktree name and branch
- Configuration options:
  - `worktreeUI.enableColorCustomization` - Enable/disable title bar colors
  - `worktreeUI.enableStatusBar` - Enable/disable status bar indicator
  - `worktreeUI.colorMappings` - Custom color mappings for specific worktrees
  - `worktreeUI.defaultColor` - Default color for unmapped worktrees
  - `worktreeUI.statusBarAlignment` - Status bar position (left/right)
  - `worktreeUI.statusBarPriority` - Status bar priority
- Commands:
  - `Git Worktree UI: Refresh Worktree Status` - Manual refresh
  - `Git Worktree UI: Show All Worktrees` - Quick picker to view/switch worktrees
  - `Git Worktree UI: Open Settings` - Open extension settings
- Automatic color generation for worktrees without custom mappings
- Smart folder naming for monorepo structures (uses parent folder name for generic `src*` folders)
- Support for workspaces opened in git repository subfolders
- Support for both VS Code and Cursor IDE
- Comprehensive unit tests (58 tests)

### Technical Details

- Built with TypeScript and esbuild
- Zero runtime dependencies (VS Code API only)
- Supports VS Code 1.85.0 and later
- Activates on `workspaceContains:.git`, `workspaceContains:**/.git`, and `onStartupFinished`
