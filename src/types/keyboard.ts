export type NavTab = 'accueil' | 'parametres';

export type KeyboardLayout = 'azerty' | 'qwerty';

export type SpacebarLanguage = 'Français (FR)' | 'English' | 'Bahasa Indonesia' | 'Keybord';

export type KeyboardFinish = 'classic' | 'slate' | 'lime';

export interface KeyboardSettings {
  layout: KeyboardLayout;
  spaceLabel: SpacebarLanguage;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  autoCaps: boolean;
  keyPreview: boolean;
  finish: KeyboardFinish;
  isKeyboardEnabled: boolean;
  isKeyboardSelected: boolean;
}

export const DEFAULT_SETTINGS: KeyboardSettings = {
  layout: 'azerty',
  spaceLabel: 'Français (FR)',
  soundEnabled: true,
  hapticEnabled: true,
  autoCaps: true,
  keyPreview: true,
  finish: 'classic',
  isKeyboardEnabled: false,
  isKeyboardSelected: false,
};
