import {useState} from 'react';
import {Keyboard, Settings, ShieldCheck, X} from 'lucide-react';

interface EnableKeyboardSheetProps {
  open: boolean;
  enabled: boolean;
  onToggleEnable: (next: boolean) => void;
  onClose: () => void;
}

export function EnableKeyboardSheet({
  open,
  enabled,
  onToggleEnable,
  onClose,
}: EnableKeyboardSheetProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="enable-kb-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-5 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1 bg-neutral-300 rounded-full mx-auto sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#D4FF00] text-[#111111] flex items-center justify-center shrink-0">
              <Keyboard className="w-5 h-5" />
            </div>
            <div>
              <h2
                id="enable-kb-sheet-title"
                className="text-lg font-bold text-[#111111]"
                style={{fontFamily: 'var(--font-display)'}}
              >
                Gérer les claviers à l&apos;écran
              </h2>
              <p className="text-xs text-neutral-500 mt-0.5">
                Paramètres de saisie · Claviers virtuels
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fermer"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl hover:bg-neutral-100 cursor-pointer"
          >
            <X className="w-5 h-5 text-neutral-600" />
          </button>
        </div>

        <div className="border border-neutral-200 rounded-2xl divide-y divide-neutral-100 overflow-hidden">
          <div className="p-4 flex items-center justify-between gap-3 bg-neutral-50/70">
            <div>
              <p className="text-sm font-semibold text-neutral-700">Clavier système (par défaut)</p>
              <p className="text-xs text-neutral-500">Toujours actif</p>
            </div>
            <span className="inline-flex h-6 w-11 items-center rounded-full bg-neutral-300 opacity-60 px-1">
              <span className="h-4 w-4 rounded-full bg-white translate-x-5" />
            </span>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => onToggleEnable(!enabled)}
            className="w-full p-4 flex items-center justify-between gap-3 text-left hover:bg-neutral-50 transition-colors cursor-pointer"
          >
            <div>
              <p className="text-sm font-bold text-[#111111]">Keybord — Français (FR)</p>
              <p className="text-xs text-neutral-500">Modèle tactile AZERTY (FR)</p>
            </div>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 ${
                enabled ? 'bg-[#111111]' : 'bg-neutral-300'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full transition-transform duration-150 ${
                  enabled ? 'translate-x-6 bg-[#D4FF00]' : 'translate-x-1 bg-white'
                }`}
              />
            </span>
          </button>
        </div>

        <div className="p-3.5 bg-[#FAFAFA] border border-neutral-200 rounded-xl flex items-start gap-2.5 text-xs text-neutral-600 leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-[#111111] shrink-0 mt-0.5" />
          <span>
            Sur Android ou iOS, pensez aussi à activer Keybord dans{' '}
            <strong className="text-[#111111]">Paramètres → Langues et saisie → Clavier à l&apos;écran</strong>{' '}
            pour l&apos;utiliser dans vos autres applications.
          </span>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="w-full min-h-[50px] px-5 py-3 bg-[#111111] text-white hover:bg-[#222222] font-semibold text-sm rounded-xl transition-colors cursor-pointer"
        >
          {enabled ? 'Valider et continuer' : 'Fermer'}
        </button>
      </div>
    </div>
  );
}

interface SelectKeyboardSheetProps {
  open: boolean;
  selected: boolean;
  onSelectKeybord: () => void;
  onSelectSystemDefault: () => void;
  onClose: () => void;
}

export function SelectKeyboardSheet({
  open,
  selected,
  onSelectKeybord,
  onSelectSystemDefault,
  onClose,
}: SelectKeyboardSheetProps) {
  const [showKeyboardKey, setShowKeyboardKey] = useState(true);
  const [activeOption, setActiveOption] = useState<'system' | 'voice' | 'keybord'>(
    selected ? 'keybord' : 'system'
  );

  if (!open) return null;

  const currentChoice = selected ? 'keybord' : activeOption === 'voice' ? 'voice' : 'system';

  return (
    <div
      className="fixed inset-0 z-50 bg-black/65 flex items-end justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="select-kb-sheet-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#252527] text-white rounded-[28px] px-6 pt-6 pb-5 space-y-5 shadow-2xl border border-white/10"
        onClick={(e) => e.stopPropagation()}
      >
        <h2
          id="select-kb-sheet-title"
          className="text-lg font-bold text-white tracking-[-0.01em]"
          style={{fontFamily: 'var(--font-display)'}}
        >
          Sélectionnez le mode de saisie
        </h2>

        <div className="space-y-1">
          {/* Option 1: Clavier système */}
          <button
            type="button"
            onClick={() => {
              setActiveOption('system');
              onSelectSystemDefault();
            }}
            className="w-full min-h-[50px] py-2 flex items-center justify-between gap-3 text-left rounded-xl hover:bg-white/5 px-1 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <span
                className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                  currentChoice === 'system' ? 'border-[#9EA8FF]' : 'border-neutral-400'
                }`}
              >
                {currentChoice === 'system' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9EA8FF]" />
                )}
              </span>
              <span className="text-[16px] font-medium text-white">Clavier système</span>
            </div>
            <Settings className="w-5 h-5 text-neutral-400 shrink-0" />
          </button>

          {/* Option 2: Saisie vocale */}
          <button
            type="button"
            onClick={() => {
              setActiveOption('voice');
              onSelectSystemDefault();
            }}
            className="w-full min-h-[50px] py-2 flex items-center justify-between gap-3 text-left rounded-xl hover:bg-white/5 px-1 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <span
                className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                  currentChoice === 'voice' ? 'border-[#9EA8FF]' : 'border-neutral-400'
                }`}
              >
                {currentChoice === 'voice' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9EA8FF]" />
                )}
              </span>
              <span className="text-[16px] font-medium text-white">Saisie vocale</span>
            </div>
          </button>

          {/* Option 3: Keybord — Français (FR) */}
          <button
            type="button"
            onClick={() => {
              setActiveOption('keybord');
              onSelectKeybord();
            }}
            className="w-full min-h-[50px] py-2 flex items-center justify-between gap-3 text-left rounded-xl hover:bg-white/5 px-1 transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-4">
              <span
                className={`w-[22px] h-[22px] rounded-full border-2 flex items-center justify-center shrink-0 ${
                  currentChoice === 'keybord' ? 'border-[#D4FF00]' : 'border-neutral-400'
                }`}
              >
                {currentChoice === 'keybord' && (
                  <span className="w-2.5 h-2.5 rounded-full bg-[#D4FF00]" />
                )}
              </span>
              <span className="text-[16px] font-semibold text-white">
                Keybord — Français (FR)
              </span>
            </div>
          </button>
        </div>

        {/* Footer switch matching Android 'Affichage de la touche Clavier' */}
        <div className="pt-2 border-t border-white/10">
          <button
            type="button"
            role="switch"
            aria-checked={showKeyboardKey}
            onClick={() => setShowKeyboardKey((v) => !v)}
            className="w-full py-1.5 flex items-center justify-between gap-4 text-left cursor-pointer"
          >
            <div>
              <p className="text-[15px] font-semibold text-white">
                Affichage de la touche Clavier
              </p>
              <p className="text-xs text-neutral-400 mt-0.5">
                Affichez ⌨ sur la barre de navigation.
              </p>
            </div>
            <span
              aria-hidden="true"
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                showKeyboardKey ? 'bg-[#9EA8FF]' : 'bg-neutral-600'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                  showKeyboardKey ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
