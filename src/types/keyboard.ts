export type NavTab = 'accueil' | 'parametres';

export type KeyboardLayout = 'qwerty' | 'azerty';

export type SpacebarLanguage = 'Français' | 'Bahasa Indonesia' | 'English' | 'Keybord';

export type KeyboardFinish = 'classic' | 'slate' | 'lime';

export interface KeyboardSettings {
  layout: KeyboardLayout;
  spaceLabel: SpacebarLanguage;
  soundEnabled: boolean;
  hapticEnabled: boolean;
  autoCaps: boolean;
  keyPreview: boolean;
  finish: KeyboardFinish;
}

export const DEFAULT_SETTINGS: KeyboardSettings = {
  layout: 'qwerty',
  spaceLabel: 'Français',
  soundEnabled: true,
  hapticEnabled: true,
  autoCaps: true,
  keyPreview: true,
  finish: 'classic',
};
