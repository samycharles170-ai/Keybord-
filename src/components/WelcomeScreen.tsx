import {useState} from 'react';
import {ArrowLeft, Check, ChevronRight, Keyboard, MousePointerClick} from 'lucide-react';
import {motion} from 'motion/react';
import {KeyboardSettings} from '../types/keyboard';
import {EnableKeyboardSheet, SelectKeyboardSheet} from './SystemKeyboardSheets';

interface WelcomeScreenProps {
  settings: KeyboardSettings;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onFinishSetup: () => void;
}

export function WelcomeScreen({
  settings,
  onUpdateSettings,
  onFinishSetup,
}: WelcomeScreenProps) {
  const [step, setStep] = useState<'welcome' | 'configure'>('welcome');
  const [showEnableSheet, setShowEnableSheet] = useState(false);
  const [showSelectSheet, setShowSelectSheet] = useState(false);
  const [enableHint, setEnableHint] = useState(false);

  const handleOpenSelect = () => {
    if (!settings.isKeyboardEnabled) {
      setEnableHint(true);
      setShowEnableSheet(true);
      return;
    }
    setEnableHint(false);
    setShowSelectSheet(true);
  };

  const handleSelectKeybord = () => {
    onUpdateSettings({
      isKeyboardSelected: true,
      layout: 'azerty',
      spaceLabel: 'Français (FR)',
    });
    setShowSelectSheet(false);
  };

  if (step === 'welcome') {
    return (
      <main className="keybord-welcome-gradient min-h-dvh w-full flex flex-col justify-between px-7 sm:px-12 py-12 sm:py-16">
        <div className="w-full max-w-2xl mx-auto flex-1 flex flex-col justify-center">
          <motion.div
            initial={{opacity: 0, y: 12}}
            animate={{opacity: 1, y: 0}}
            transition={{duration: 0.38, ease: [0.16, 1, 0.3, 1]}}
            className="text-left"
          >
            <h1
              className="font-semibold tracking-[-0.03em] text-[#111111] leading-[1.08] text-balance"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(2.5rem, 8vw, 4.25rem)',
              }}
            >
              Bienvenue chez
              <br />
              Keybord
            </h1>
          </motion.div>
        </div>

        <motion.div
          initial={{opacity: 0, y: 14}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.42, delay: 0.08, ease: [0.16, 1, 0.3, 1]}}
          className="w-full max-w-2xl mx-auto pt-8"
        >
          <button
            type="button"
            onClick={() => setStep('configure')}
            className="w-full sm:w-auto sm:min-w-[300px] min-h-[56px] px-8 py-4 bg-[#111111] text-white font-semibold text-base tracking-[-0.01em] rounded-2xl shadow-lg shadow-black/15 hover:bg-[#222222] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] whitespace-nowrap"
          >
            Configurer mon clavier
          </button>
        </motion.div>
      </main>
    );
  }

  const isReady = settings.isKeyboardEnabled && settings.isKeyboardSelected;

  return (
    <main className="keybord-welcome-gradient min-h-dvh w-full flex flex-col justify-between px-6 sm:px-12 py-8 sm:py-12">
      <div className="w-full max-w-2xl mx-auto space-y-6">
        <button
          type="button"
          onClick={() => setStep('welcome')}
          className="min-h-[42px] px-3 -ml-3 rounded-xl text-sm font-semibold text-[#111111]/80 hover:text-[#111111] hover:bg-black/5 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Retour</span>
        </button>

        <motion.div
          initial={{opacity: 0, y: 10}}
          animate={{opacity: 1, y: 0}}
          transition={{duration: 0.32, ease: [0.16, 1, 0.3, 1]}}
          className="space-y-2"
        >
          <h1
            className="text-3xl sm:text-4xl font-bold tracking-[-0.03em] text-[#111111]"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Configuration du clavier
          </h1>
          <p className="text-sm sm:text-base text-[#111111]/75 max-w-lg">
            Activez Keybord puis sélectionnez-le dans le menu système pour utiliser le modèle Français (FR).
          </p>
        </motion.div>

        <div className="space-y-3.5 pt-2">
          {/* Step 1: Activer le clavier */}
          <button
            type="button"
            onClick={() => {
              setEnableHint(false);
              setShowEnableSheet(true);
            }}
            className={`w-full p-4 sm:p-5 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition-all cursor-pointer shadow-sm ${
              settings.isKeyboardEnabled
                ? 'bg-white border-[#111111]'
                : 'bg-white/95 border-black/10 hover:border-[#111111]'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.isKeyboardEnabled
                    ? 'bg-[#D4FF00] text-[#111111]'
                    : 'bg-[#111111] text-white'
                }`}
              >
                {settings.isKeyboardEnabled ? (
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                ) : (
                  <Keyboard className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Étape 1
                </p>
                <p className="text-base font-bold text-[#111111]">
                  Activer le clavier
                </p>
                <p className="text-xs text-neutral-600 mt-0.5">
                  {settings.isKeyboardEnabled
                    ? 'Keybord (Français FR) est activé'
                    : 'Autoriser Keybord dans les claviers système'}
                </p>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-neutral-100 text-[#111111]">
              {settings.isKeyboardEnabled ? 'Activé' : 'Activer'}
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          {/* Step 2: Sélectionner le clavier */}
          <button
            type="button"
            onClick={handleOpenSelect}
            className={`w-full p-4 sm:p-5 rounded-2xl border-2 text-left flex items-center justify-between gap-4 transition-all cursor-pointer shadow-sm ${
              settings.isKeyboardSelected
                ? 'bg-white border-[#111111]'
                : settings.isKeyboardEnabled
                  ? 'bg-white/95 border-black/15 hover:border-[#111111]'
                  : 'bg-white/75 border-black/10 opacity-85 hover:opacity-100'
            }`}
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
                  settings.isKeyboardSelected
                    ? 'bg-[#D4FF00] text-[#111111]'
                    : settings.isKeyboardEnabled
                      ? 'bg-[#111111] text-white'
                      : 'bg-neutral-200 text-neutral-600'
                }`}
              >
                {settings.isKeyboardSelected ? (
                  <Check className="w-5 h-5" strokeWidth={2.5} />
                ) : (
                  <MousePointerClick className="w-5 h-5" />
                )}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-wide text-neutral-500">
                  Étape 2
                </p>
                <p className="text-base font-bold text-[#111111]">
                  Sélectionner le clavier
                </p>
                <p className="text-xs text-neutral-600 mt-0.5">
                  {settings.isKeyboardSelected
                    ? 'Keybord — Français (FR) sélectionné'
                    : 'Ouvrir le sélecteur système pour choisir Keybord'}
                </p>
              </div>
            </div>
            <span className="shrink-0 inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg bg-neutral-100 text-[#111111]">
              {settings.isKeyboardSelected ? 'Sélectionné' : 'Choisir'}
              <ChevronRight className="w-4 h-4" />
            </span>
          </button>

          {enableHint && !settings.isKeyboardEnabled && (
            <p className="text-xs font-semibold text-[#111111] bg-white/80 border border-black/10 rounded-xl px-3.5 py-2.5">
              Activez d&apos;abord Keybord à l&apos;étape 1 avant de le sélectionner dans le menu système.
            </p>
          )}
        </div>
      </div>

      <div className="w-full max-w-2xl mx-auto pt-8 space-y-2.5">
        <button
          type="button"
          onClick={onFinishSetup}
          disabled={!isReady}
          className="w-full min-h-[56px] px-8 py-4 bg-[#111111] text-white font-semibold text-base tracking-[-0.01em] rounded-2xl shadow-lg shadow-black/15 hover:bg-[#222222] active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed transition-all cursor-pointer whitespace-nowrap"
        >
          {isReady ? 'Ouvrir mon clavier (Français FR)' : 'Terminez les 2 étapes ci-dessus'}
        </button>

        {!isReady && (
          <button
            type="button"
            onClick={onFinishSetup}
            className="w-full min-h-[42px] text-xs font-semibold text-[#111111]/75 hover:text-[#111111] transition-colors cursor-pointer"
          >
            Passer pour l&apos;instant et tester l&apos;aperçu
          </button>
        )}
      </div>

      <EnableKeyboardSheet
        open={showEnableSheet}
        enabled={settings.isKeyboardEnabled}
        onToggleEnable={(next) => {
          onUpdateSettings({
            isKeyboardEnabled: next,
            ...(next ? {} : {isKeyboardSelected: false}),
          });
        }}
        onClose={() => setShowEnableSheet(false)}
      />

      <SelectKeyboardSheet
        open={showSelectSheet}
        selected={settings.isKeyboardSelected}
        onSelectKeybord={handleSelectKeybord}
        onSelectSystemDefault={() => {
          onUpdateSettings({isKeyboardSelected: false});
          setShowSelectSheet(false);
        }}
        onClose={() => setShowSelectSheet(false)}
      />
    </main>
  );
}
