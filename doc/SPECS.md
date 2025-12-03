# Git Worktree UI Variants - Project Specifications

## Problem Statement

When working with git worktrees, developers often have multiple instances of VS Code/Cursor open, each pointing to a different worktree of the same repository. It's easy to lose track of which IDE window corresponds to which worktree, leading to:
- Committing changes to the wrong branch
- Confusion when switching between windows
- Wasted time verifying which worktree is active

## Solution Overview

A VS Code/Cursor extension that provides immediate visual identification of the current git worktree through:
1. **Color-coded title bar**: Different background color for each worktree
2. **Status bar indicator**: Clear text label showing the worktree name

## Target Users

- Developers using git worktrees for parallel development
- Teams managing multiple feature branches simultaneously
- Anyone who frequently works across multiple git worktrees

## Functional Requirements

### FR-1: Worktree Detection
- Detect if the current workspace is a git repository
- Identify if the workspace is the main repository or a linked worktree
- Extract the worktree name from the git directory structure
- Handle edge cases: no git, detached HEAD, bare repositories

### FR-2: Title Bar Color Customization
- Apply a distinct background color to the title bar based on worktree
- Support user-configurable color mappings per worktree name
- Generate consistent colors for worktrees without explicit mappings
- Ensure text remains readable (sufficient contrast)
- Apply colors to related UI elements (activity bar border, status bar)

### FR-3: Status Bar Indicator
- Display a status bar item showing the current worktree name
- Use an appropriate icon (git-branch or similar)
- Position on the left side for visibility
- Provide tooltip with additional information
- Allow clicking to show worktree list or actions

### FR-4: Configuration
- Enable/disable the extension features individually
- Configure custom color mappings for specific worktrees
- Set default color scheme (hue range, saturation, lightness)
- Option to reset colors when extension is disabled

### FR-5: Commands
- Command to refresh worktree detection
- Command to open extension settings
- Command to list all worktrees (with option to open in new window)

## Non-Functional Requirements

### NFR-1: Performance
- Extension activation < 100ms
- Worktree detection < 50ms
- No blocking of VS Code main thread
- Minimal memory footprint

### NFR-2: Compatibility
- VS Code version 1.85.0 and later
- Cursor IDE (VS Code fork) compatibility
- Cross-platform: Windows, macOS, Linux
- Works with `window.titleBarStyle: "custom"` setting

### NFR-3: Reliability
- Graceful degradation when git is unavailable
- No crashes from unexpected git output
- Proper cleanup on deactivation

### NFR-4: User Experience
- Zero configuration required for basic functionality
- Intuitive default color scheme
- Non-intrusive presence
- Clear feedback when features can't be applied

## UX Decisions

### Color Generation Strategy
For worktrees without explicit color mappings:
1. Generate a hash from the worktree name
2. Map hash to a hue value (0-360)
3. Use fixed saturation (60-70%) and lightness (35-45%) for good visibility
4. Ensure generated colors are sufficiently distinct

### Default Color Palette
- Main repository: Purple (`#553955`) - indicates "root"
- Feature branches: Generated blue-green spectrum
- Hotfix branches: Warm colors (orange/red range) for urgency indication

### Status Bar Design
```
$(git-branch) worktree-name
```
- Left-aligned, high priority (100)
- Icon: git-branch (familiar to git users)
- Text: Short worktree name (folder name, not full path)
- Tooltip: Full path and additional worktree info

### Title Bar Appearance
- Active window: Full saturation color
- Inactive window: Slightly desaturated (90% alpha)
- Text color: White for dark backgrounds, automatic contrast adjustment

## Out of Scope

- Creating or removing worktrees (use git CLI or existing extensions)
- Branch switching within worktrees
- Git operations (commit, push, pull)
- Worktree synchronization features
- Remote worktree support

## Success Criteria

1. User can immediately identify which worktree a window belongs to
2. Different worktrees have visually distinct appearances
3. Extension works out-of-the-box with sensible defaults
4. Advanced users can fully customize the color scheme
5. No measurable impact on VS Code startup time
6. Zero crashes or errors during normal usage
