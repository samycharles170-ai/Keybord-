import {useEffect, useState} from 'react';
import {AccueilView} from './components/AccueilView';
import {BottomNav} from './components/BottomNav';
import {OfflineIndicator} from './components/OfflineIndicator';
import {ParametresView} from './components/ParametresView';
import {WelcomeScreen} from './components/WelcomeScreen';
import {DEFAULT_SETTINGS, KeyboardSettings, NavTab} from './types/keyboard';

const STORAGE_KEY_SETTINGS = 'keybord_settings_v2';

export default function App() {
  const [hasEnteredApp, setHasEnteredApp] = useState(false);
  const [activeTab, setActiveTab] = useState<NavTab>('accueil');
  const [composedText, setComposedText] = useState('');
  const [settings, setSettings] = useState<KeyboardSettings>(() => {
    if (typeof window === 'undefined') return DEFAULT_SETTINGS;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_SETTINGS);
      if (saved) {
        return {...DEFAULT_SETTINGS, ...JSON.parse(saved)};
      }
    } catch {
      // Ignore storage read errors
    }
    return DEFAULT_SETTINGS;
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SETTINGS, JSON.stringify(settings));
    } catch {
      // Ignore storage write errors
    }
  }, [settings]);

  const handleUpdateSettings = (patch: Partial<KeyboardSettings>) => {
    setSettings((prev) => ({...prev, ...patch}));
  };

  if (!hasEnteredApp) {
    return (
      <>
        <OfflineIndicator />
        <WelcomeScreen
          settings={settings}
          onUpdateSettings={handleUpdateSettings}
          onFinishSetup={() => setHasEnteredApp(true)}
        />
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-white text-[#111111] flex flex-col">
      <OfflineIndicator />
      <main className="flex-1 w-full">
        {activeTab === 'accueil' ? (
          <AccueilView
            text={composedText}
            onChangeText={setComposedText}
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onOpenSettings={() => setActiveTab('parametres')}
          />
        ) : (
          <ParametresView
            settings={settings}
            onUpdateSettings={handleUpdateSettings}
            onResetWelcome={() => {
              setActiveTab('accueil');
              setHasEnteredApp(false);
            }}
          />
        )}
      </main>

      <BottomNav activeTab={activeTab} onSelectTab={setActiveTab} />
    </div>
  );
}
