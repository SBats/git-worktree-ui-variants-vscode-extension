/**
 * Color customization manager
 */

import * as vscode from 'vscode';
import { ColorScheme } from '../types';
import { getSettings } from '../config/settings';
import {
  generateColorFromString,
  getContrastTextColor,
  addAlpha,
  isValidHex,
} from './color-utils';

/**
 * Manages title bar and UI color customization
 */
export class ColorManager {
  private currentColor: string | null = null;

  /**
   * Apply colors based on worktree name
   */
  async applyColors(worktreeName: string): Promise<void> {
    const color = this.getColorForWorktree(worktreeName);

    // Skip if color hasn't changed
    if (color === this.currentColor) {
      return;
    }

    this.currentColor = color;
    const scheme = this.createColorScheme(color);
    await this.applyColorScheme(scheme);
  }

  /**
   * Get the color for a worktree name
   */
  getColorForWorktree(worktreeName: string): string {
    const settings = getSettings();

    // Check custom mappings first
    const mappedColor = settings.colorMappings[worktreeName];
    if (mappedColor && isValidHex(mappedColor)) {
      return mappedColor;
    }

    // Check for partial matches (e.g., 'feature-' prefix)
    for (const [pattern, color] of Object.entries(settings.colorMappings)) {
      if (
        worktreeName.startsWith(pattern) ||
        worktreeName.includes(pattern)
      ) {
        if (isValidHex(color)) {
          return color;
        }
      }
    }

    // Generate color from name hash
    return generateColorFromString(worktreeName);
  }

  /**
   * Create a complete color scheme from a base color
   */
  private createColorScheme(baseColor: string): ColorScheme {
    const foregroundColor = getContrastTextColor(baseColor);

    return {
      titleBarActiveBackground: baseColor,
      titleBarActiveForeground: foregroundColor,
      titleBarInactiveBackground: addAlpha(baseColor, 0.8),
      titleBarInactiveForeground: addAlpha(foregroundColor, 0.8),
      activityBarBackground: baseColor,
      activityBarBorder: addAlpha(foregroundColor, 0.2),
    };
  }

  /**
   * Apply color scheme to VS Code workspace settings
   */
  private async applyColorScheme(scheme: ColorScheme): Promise<void> {
    const config = vscode.workspace.getConfiguration('workbench');

    const colorCustomizations = {
      'titleBar.activeBackground': scheme.titleBarActiveBackground,
      'titleBar.activeForeground': scheme.titleBarActiveForeground,
      'titleBar.inactiveBackground': scheme.titleBarInactiveBackground,
      'titleBar.inactiveForeground': scheme.titleBarInactiveForeground,
      // Optional: also customize activity bar for more visual impact
      // 'activityBar.background': scheme.activityBarBackground,
      // 'activityBar.activeBorder': scheme.activityBarBorder,
    };

    await config.update(
      'colorCustomizations',
      colorCustomizations,
      vscode.ConfigurationTarget.Workspace
    );
  }

  /**
   * Reset colors to default (remove customizations)
   */
  async resetColors(): Promise<void> {
    this.currentColor = null;

    const config = vscode.workspace.getConfiguration('workbench');
    const current = config.get<Record<string, string>>('colorCustomizations') ?? {};

    // Remove only the properties we set
    const keysToRemove = [
      'titleBar.activeBackground',
      'titleBar.activeForeground',
      'titleBar.inactiveBackground',
      'titleBar.inactiveForeground',
      'activityBar.background',
      'activityBar.activeBorder',
    ];

    const cleaned: Record<string, string> = {};
    for (const [key, value] of Object.entries(current)) {
      if (!keysToRemove.includes(key)) {
        cleaned[key] = value;
      }
    }

    // Only update if there's a change
    if (Object.keys(cleaned).length !== Object.keys(current).length) {
      await config.update(
        'colorCustomizations',
        Object.keys(cleaned).length > 0 ? cleaned : undefined,
        vscode.ConfigurationTarget.Workspace
      );
    }
  }
}
