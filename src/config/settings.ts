/**
 * Configuration management
 */

import * as vscode from 'vscode';
import { ExtensionSettings } from '../types';

/** Configuration section name */
const CONFIG_SECTION = 'worktreeUI';

/**
 * Get current extension settings
 */
export function getSettings(): ExtensionSettings {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);

  return {
    enableColorCustomization: config.get<boolean>('enableColorCustomization', true),
    enableStatusBar: config.get<boolean>('enableStatusBar', true),
    colorMappings: config.get<Record<string, string>>('colorMappings', {}),
    defaultColor: config.get<string>('defaultColor', '#553955'),
    statusBarAlignment: config.get<'left' | 'right'>('statusBarAlignment', 'left'),
    statusBarPriority: config.get<number>('statusBarPriority', 100),
  };
}

/**
 * Update a specific setting
 */
export async function updateSetting<K extends keyof ExtensionSettings>(
  key: K,
  value: ExtensionSettings[K],
  target: vscode.ConfigurationTarget = vscode.ConfigurationTarget.Workspace
): Promise<void> {
  const config = vscode.workspace.getConfiguration(CONFIG_SECTION);
  await config.update(key, value, target);
}

/**
 * Register a callback for settings changes
 */
export function onSettingsChange(
  callback: () => void | Promise<void>
): vscode.Disposable {
  return vscode.workspace.onDidChangeConfiguration((event) => {
    if (event.affectsConfiguration(CONFIG_SECTION)) {
      callback();
    }
  });
}

/**
 * Get a specific color mapping
 */
export function getColorMapping(worktreeName: string): string | undefined {
  const settings = getSettings();
  return settings.colorMappings[worktreeName];
}

/**
 * Set a color mapping for a worktree
 */
export async function setColorMapping(
  worktreeName: string,
  color: string
): Promise<void> {
  const settings = getSettings();
  const mappings = { ...settings.colorMappings, [worktreeName]: color };
  await updateSetting('colorMappings', mappings);
}

/**
 * Remove a color mapping
 */
export async function removeColorMapping(worktreeName: string): Promise<void> {
  const settings = getSettings();
  const mappings = { ...settings.colorMappings };
  delete mappings[worktreeName];
  await updateSetting('colorMappings', mappings);
}
