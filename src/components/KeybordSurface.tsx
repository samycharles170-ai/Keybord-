import {useEffect, useRef, useState} from 'react';
import {Check, RotateCcw, Trophy} from 'lucide-react';
import {
  KeyboardFinish,
  KeyboardLayout,
  KeyboardSettings,
  SpacebarLanguage,
} from '../types/keyboard';
import {playKeyFeedback} from '../utils/feedback';

type ToolbarPanel = 'none' | 'emoji' | 'theme' | 'snippets' | 'translate' | 'game';
type ShiftMode = 'off' | 'once' | 'caps';
type LayerMode = 'letters' | 'sym1' | 'sym2';

interface KeybordSurfaceProps {
  value: string;
  onChange: (nextValue: string) => void;
  settings: KeyboardSettings;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onOpenSettings?: () => void;
}

const QWERTY_ROWS = [
  ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'],
  ['Z', 'X', 'C', 'V', 'B', 'N', 'M'],
];

const AZERTY_ROWS = [
  ['A', 'Z', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'],
  ['Q', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'M'],
  ['W', 'X', 'C', 'V', 'B', 'N', "'"],
];

const ACCENT_VARIANTS: Record<string, string[]> = {
  E: ['é', 'è', 'ê', 'ë', '€'],
  A: ['à', 'â', 'æ', '@'],
  U: ['ù', 'û', 'ü'],
  I: ['î', 'ï'],
  O: ['ô', 'œ'],
  C: ['ç'],
  Y: ['ÿ'],
};

const ACCENT_HINTS: Record<string, string> = {
  E: 'é',
  A: 'à',
  U: 'ù',
  I: 'î',
  O: 'ô',
  C: 'ç',
};

const SYM1_ROWS = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'],
  ['@', '#', '€', '_', '&', '-', '+', '(', ')', '/'],
  ['*', '"', "'", ':', ';', '!', '?'],
];

const SYM2_ROWS = [
  ['~', '`', '|', '•', '√', 'π', '÷', '×', '¶', 'Δ'],
  ['£', '¢', '$', '^', '°', '=', '{', '}', '\\', '%'],
  ['©', '®', '™', '✓', '[', ']', '<'],
];

const EMOJI_LIST = [
  '😀', '😂', '🥰', '😎', '🤩', '🙌', '👏', '🔥',
  '✨', '❤️', '👍', '🙏', '🎉', '💡', '📱', '⌨️',
  '⚡', '🚀', '✅', '💬', '📍', '⏰', '☕', '🎧',
];

const QUICK_SNIPPETS = [
  'Bonjour, comment vas-tu ?',
  "J'arrive dans 5 minutes !",
  'Merci beaucoup 🙏',
  "D'accord, ça marche pour moi.",
  'On se rappelle un peu plus tard ?',
  'Peux-tu me renvoyer le lien ?',
];

const CHALLENGE_PHRASES = [
  'Bienvenue chez Keybord',
  'Le clavier rapide du telephone',
  'Taper vite avec style',
];

export function KeybordSurface({
  value,
  onChange,
  settings,
  onUpdateSettings,
  onOpenSettings,
}: KeybordSurfaceProps) {
  const [shiftMode, setShiftMode] = useState<ShiftMode>(settings.autoCaps ? 'once' : 'off');
  const [layer, setLayer] = useState<LayerMode>('letters');
  const [activePanel, setActivePanel] = useState<ToolbarPanel>('none');
  const [pressedKey, setPressedKey] = useState<string | null>(null);
  const [isListening, setIsListening] = useState(false);
  const [voiceNotice, setVoiceNotice] = useState<string | null>(null);
  const [punctMenu, setPunctMenu] = useState<'comma' | 'dot' | null>(null);
  const [accentMenuKey, setAccentMenuKey] = useState<string | null>(null);

  // Typing challenge state for the gamepad icon
  const [challengeIndex, setChallengeIndex] = useState(0);
  const [challengeStartTime, setChallengeStartTime] = useState<number | null>(null);
  const [challengeWpm, setChallengeWpm] = useState<number | null>(null);

  const lastShiftTapRef = useRef<number>(0);
  const backspaceTimerRef = useRef<number | null>(null);
  const backspaceIntervalRef = useRef<number | null>(null);
  const accentTimerRef = useRef<number | null>(null);
  const accentLongPressRef = useRef<boolean>(false);
  const valueRef = useRef<string>(value);
  valueRef.current = value;

  const pressedTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (backspaceTimerRef.current) window.clearTimeout(backspaceTimerRef.current);
      if (backspaceIntervalRef.current) window.clearInterval(backspaceIntervalRef.current);
      if (accentTimerRef.current) window.clearTimeout(accentTimerRef.current);
      if (pressedTimeoutRef.current) window.clearTimeout(pressedTimeoutRef.current);
    };
  }, []);

  // Auto-capitalize at start or after sentence punctuation
  useEffect(() => {
    if (!settings.autoCaps) return;
    if (value.length === 0 || /[.!?]\s$/.test(value) || /\n$/.test(value)) {
      setShiftMode((prev) => (prev === 'caps' ? 'caps' : 'once'));
    }
  }, [value, settings.autoCaps]);

  const showKeyPopup = (label: string) => {
    if (!settings.keyPreview) return;
    setPressedKey(label);
    if (pressedTimeoutRef.current) window.clearTimeout(pressedTimeoutRef.current);
    pressedTimeoutRef.current = window.setTimeout(() => {
      setPressedKey(null);
    }, 150);
  };

  const triggerChallengeCheck = (nextText: string) => {
    if (activePanel !== 'game') return;
    const target = CHALLENGE_PHRASES[challengeIndex];
    if (!challengeStartTime && nextText.length > 0) {
      setChallengeStartTime(Date.now());
    }
    if (nextText.trim().toLowerCase() === target.toLowerCase()) {
      const elapsedSec = Math.max(1, ((Date.now() - (challengeStartTime || Date.now())) / 1000));
      const words = target.split(' ').length;
      setChallengeWpm(Math.round((words / elapsedSec) * 60));
    }
  };

  const insertCharacter = (char: string, feedbackType: 'letter' | 'space' | 'enter' = 'letter') => {
    playKeyFeedback(feedbackType, settings.soundEnabled, settings.hapticEnabled);
    showKeyPopup(char === ' ' ? '' : char);

    const isUnicodeLetter = /^\p{L}$/u.test(char);
    let outputChar = char;
    if (layer === 'letters' && isUnicodeLetter) {
      outputChar = shiftMode === 'off' ? char.toLowerCase() : char.toUpperCase();
    }

    const nextText = valueRef.current + outputChar;
    onChange(nextText);
    triggerChallengeCheck(nextText);

    if (layer === 'letters' && shiftMode === 'once' && isUnicodeLetter) {
      setShiftMode('off');
    }
    setPunctMenu(null);
    setAccentMenuKey(null);
  };

  const startAccentLongPress = (baseChar: string) => {
    if (layer !== 'letters' || !ACCENT_VARIANTS[baseChar]) return;
    accentLongPressRef.current = false;
    if (accentTimerRef.current) window.clearTimeout(accentTimerRef.current);
    accentTimerRef.current = window.setTimeout(() => {
      accentLongPressRef.current = true;
      playKeyFeedback('modifier', settings.soundEnabled, settings.hapticEnabled);
      setPunctMenu(null);
      setAccentMenuKey(baseChar);
    }, 340);
  };

  const cancelAccentLongPress = () => {
    if (accentTimerRef.current) {
      window.clearTimeout(accentTimerRef.current);
      accentTimerRef.current = null;
    }
  };

  const handleLetterTap = (char: string) => {
    if (accentLongPressRef.current) {
      accentLongPressRef.current = false;
      return;
    }
    insertCharacter(char, 'letter');
  };

  const handleBackspaceOnce = () => {
    playKeyFeedback('backspace', settings.soundEnabled, settings.hapticEnabled);
    const current = valueRef.current;
    if (current.length === 0) return;
    // Handle surrogate pairs (emojis) cleanly
    const chars = Array.from(current);
    chars.pop();
    onChange(chars.join(''));
  };

  const startBackspaceHold = () => {
    handleBackspaceOnce();
    backspaceTimerRef.current = window.setTimeout(() => {
      backspaceIntervalRef.current = window.setInterval(() => {
        handleBackspaceOnce();
      }, 65);
    }, 360);
  };

  const stopBackspaceHold = () => {
    if (backspaceTimerRef.current) {
      window.clearTimeout(backspaceTimerRef.current);
      backspaceTimerRef.current = null;
    }
    if (backspaceIntervalRef.current) {
      window.clearInterval(backspaceIntervalRef.current);
      backspaceIntervalRef.current = null;
    }
  };

  const handleShiftPress = () => {
    playKeyFeedback('modifier', settings.soundEnabled, settings.hapticEnabled);
    if (layer === 'sym1') {
      setLayer('sym2');
      return;
    }
    if (layer === 'sym2') {
      setLayer('sym1');
      return;
    }
    const now = Date.now();
    if (now - lastShiftTapRef.current < 320) {
      setShiftMode(shiftMode === 'caps' ? 'off' : 'caps');
    } else {
      setShiftMode(shiftMode === 'off' ? 'once' : 'off');
    }
    lastShiftTapRef.current = now;
  };

  const handleSymPress = () => {
    playKeyFeedback('modifier', settings.soundEnabled, settings.hapticEnabled);
    setActivePanel('none');
    setLayer((prev) => (prev === 'letters' ? 'sym1' : 'letters'));
  };

  const handleVoiceInput = () => {
    playKeyFeedback('modifier', settings.soundEnabled, settings.hapticEnabled);
    const SpeechRec =
      (window as unknown as {SpeechRecognition?: unknown; webkitSpeechRecognition?: unknown}).SpeechRecognition ||
      (window as unknown as {webkitSpeechRecognition?: unknown}).webkitSpeechRecognition;

    if (!SpeechRec) {
      setVoiceNotice('Dictée vocale non prise en charge sur ce navigateur.');
      window.setTimeout(() => setVoiceNotice(null), 2600);
      return;
    }

    try {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRec as any)();
      recognition.lang =
        settings.spaceLabel === 'English'
          ? 'en-US'
          : settings.spaceLabel === 'Bahasa Indonesia'
            ? 'id-ID'
            : 'fr-FR';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      setIsListening(true);
      setVoiceNotice('Parlez maintenant...');

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          const prefix = valueRef.current && !valueRef.current.endsWith(' ') ? ' ' : '';
          onChange(valueRef.current + prefix + transcript);
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        setVoiceNotice('Micro inaccessible ou autorisation refusée.');
        window.setTimeout(() => setVoiceNotice(null), 2600);
      };
      recognition.onend = () => {
        setIsListening(false);
        setVoiceNotice(null);
      };

      recognition.start();
    } catch {
      setIsListening(false);
      setVoiceNotice('Dictée vocale indisponible.');
      window.setTimeout(() => setVoiceNotice(null), 2600);
    }
  };

  const togglePanel = (panel: ToolbarPanel) => {
    playKeyFeedback('modifier', settings.soundEnabled, settings.hapticEnabled);
    if (panel === 'game' && activePanel !== 'game') {
      onChange('');
      setChallengeStartTime(null);
      setChallengeWpm(null);
    }
    setActivePanel((prev) => (prev === panel ? 'none' : panel));
  };

  const chassisBg =
    settings.finish === 'slate'
      ? 'bg-[#DDE1E6]'
      : settings.finish === 'lime'
        ? 'bg-[#ECF5B8]'
        : 'bg-[#E5E6E8]';

  const funcKeyBg =
    settings.finish === 'slate'
      ? 'bg-[#ECEFF3] active:bg-[#D5D9DF]'
      : settings.finish === 'lime'
        ? 'bg-[#F5FAD6] active:bg-[#DFEC94]'
        : 'bg-[#EBECEE] active:bg-[#D7D9DD]';

  const activeRows =
    layer === 'sym1'
      ? SYM1_ROWS
      : layer === 'sym2'
        ? SYM2_ROWS
        : settings.layout === 'azerty'
          ? AZERTY_ROWS
          : QWERTY_ROWS;

  const isUpper = layer === 'letters' && shiftMode !== 'off';

  return (
    <div
      className={`w-full select-none rounded-none sm:rounded-xl overflow-hidden border-y sm:border border-black/[0.07] transition-colors duration-150 ${chassisBg}`}
      role="group"
      aria-label="Clavier tactile Keybord"
    >
      {/* Top Toolbar Row — faithfully recreating the 6 icons from the reference image */}
      <div className="grid grid-cols-6 items-center h-12 px-1 sm:px-2 border-b border-black/[0.05]">
        {/* 1. Emoji Smiley */}
        <button
          type="button"
          onClick={() => togglePanel('emoji')}
          aria-label="Emojis"
          aria-pressed={activePanel === 'emoji'}
          className={`h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            activePanel === 'emoji' ? 'bg-black/[0.08]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2D2D2F" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="9.5" />
            <circle cx="9" cy="10" r="0.9" fill="#2D2D2F" stroke="none" />
            <circle cx="15" cy="10" r="0.9" fill="#2D2D2F" stroke="none" />
            <path d="M8.5 14.3C9.4 15.7 10.6 16.3 12 16.3C13.4 16.3 14.6 15.7 15.5 14.3" />
          </svg>
        </button>

        {/* 2. T-shirt with Heart (Themes / Finish) */}
        <button
          type="button"
          onClick={() => togglePanel('theme')}
          aria-label="Apparence du clavier"
          aria-pressed={activePanel === 'theme'}
          className={`h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            activePanel === 'theme' ? 'bg-black/[0.08]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
            <path d="M12 3.5C12 2.6 12.8 2 13.5 2.4C14 2.7 13.8 3.6 12.8 4" stroke="#2D2D2F" strokeWidth="1.5" strokeLinecap="round" />
            <path
              d="M8.7 5.2L4.2 7.4L5.6 11.4L7.7 10.6V19.6C7.7 20.1 8.1 20.5 8.6 20.5H15.4C15.9 20.5 16.3 20.1 16.3 19.6V10.6L18.4 11.4L19.8 7.4L15.3 5.2C14.6 6.2 13.4 6.7 12 6.7C10.6 6.7 9.4 6.2 8.7 5.2Z"
              fill="#2D2D2F"
            />
            <path
              d="M12 15.1C12 15.1 9.5 13.5 9.5 11.7C9.5 10.9 10.1 10.3 10.8 10.3C11.3 10.3 11.8 10.6 12 11C12.2 10.6 12.7 10.3 13.2 10.3C13.9 10.3 14.5 10.9 14.5 11.7C14.5 13.5 12 15.1 12 15.1Z"
              fill="#FFFFFF"
            />
          </svg>
        </button>

        {/* 3. Document with Lightning Bolt (Quick Snippets) */}
        <button
          type="button"
          onClick={() => togglePanel('snippets')}
          aria-label="Raccourcis de texte"
          aria-pressed={activePanel === 'snippets'}
          className={`h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            activePanel === 'snippets' ? 'bg-black/[0.08]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2D2D2F" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M13 20H6.5C5.7 20 5 19.3 5 18.5V5.5C5 4.7 5.7 4 6.5 4H16.5C17.3 4 18 4.7 18 5.5V10.5" />
            <path d="M8.5 8.5H14.5" />
            <path d="M8.5 12H13.5" />
            <path d="M8.5 15.5H11" />
            <path d="M17.5 12L14.5 16.2H17.2L16.2 20.5L19.8 15.6H17L17.5 12Z" fill="#2D2D2F" stroke="none" />
          </svg>
        </button>

        {/* 4. Translate A / 文 */}
        <button
          type="button"
          onClick={() => togglePanel('translate')}
          aria-label="Langue et disposition"
          aria-pressed={activePanel === 'translate'}
          className={`h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            activePanel === 'translate' ? 'bg-black/[0.08]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#2D2D2F" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3.5" y="3.5" width="10.5" height="10.5" rx="2" fill="none" />
            <path d="M7 11L8.8 6.3L10.6 11" />
            <path d="M7.5 9.6H10.1" />
            <rect x="10" y="10" width="10.5" height="10.5" rx="2" fill={settings.finish === 'classic' ? '#E5E6E8' : '#E3E7EC'} />
            <path d="M12.7 13.5H17.8" />
            <path d="M15.2 12.2V13.5" />
            <path d="M13.6 13.5C14 15.5 15.3 17.2 17.3 18.2" />
            <path d="M16.9 13.5C16.5 15.5 15.2 17.2 13.2 18.2" />
          </svg>
        </button>

        {/* 5. Microphone */}
        <button
          type="button"
          onClick={handleVoiceInput}
          aria-label="Dictée vocale"
          aria-pressed={isListening}
          className={`h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            isListening ? 'bg-[#D4FF00]/70' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#2D2D2F" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
            <rect x="9" y="3.5" width="6" height="10" rx="3" />
            <path d="M5.5 11.5C5.5 15.1 8.4 17.8 12 17.8C15.6 17.8 18.5 15.1 18.5 11.5" />
            <path d="M12 17.8V21" />
            <path d="M9 21H15" />
          </svg>
        </button>

        {/* 6. Game Controller with signature red dot */}
        <button
          type="button"
          onClick={() => togglePanel('game')}
          aria-label="Défi de frappe rapide"
          aria-pressed={activePanel === 'game'}
          className={`relative h-10 flex items-center justify-center rounded-lg transition-colors cursor-pointer ${
            activePanel === 'game' ? 'bg-black/[0.08]' : 'hover:bg-black/[0.04]'
          }`}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#2D2D2F" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6.5 8.5H17.5C19.5 8.5 21 10.2 21.3 12.6L21.7 16C21.9 17.6 20.6 18.8 19.2 18.4C18.3 18.1 17.5 17.3 16.8 16.3C16.4 15.7 15.8 15.5 15.1 15.5H8.9C8.2 15.5 7.6 15.7 7.2 16.3C6.5 17.3 5.7 18.1 4.8 18.4C3.4 18.8 2.1 17.6 2.3 16L2.7 12.6C3 10.2 4.5 8.5 6.5 8.5Z" />
            <path d="M7.5 11.2V13.8" />
            <path d="M6.2 12.5H8.8" />
            <circle cx="15.3" cy="11.8" r="0.85" fill="#2D2D2F" stroke="none" />
            <circle cx="17.4" cy="13.2" r="0.85" fill="#2D2D2F" stroke="none" />
          </svg>
          <span
            className="absolute top-1.5 right-3 sm:right-4 w-2 h-2 rounded-full bg-[#E53935]"
            aria-hidden="true"
          />
        </button>
      </div>

      {/* Voice dictation status bar when active */}
      {voiceNotice && (
        <div className="px-3 py-1.5 bg-[#111111] text-white text-xs font-medium text-center">
          {voiceNotice}
        </div>
      )}

      {/* Optional Mini-Challenge Banner when Gamepad icon is toggled */}
      {activePanel === 'game' && (
        <div className="px-3.5 py-2.5 bg-white/85 border-b border-black/[0.06] flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] font-medium text-neutral-500">
              Défi frappe rapide · Tapez exactement :
            </p>
            <p className="text-sm font-bold text-[#111111] truncate">
              « {CHALLENGE_PHRASES[challengeIndex]} »
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            {challengeWpm !== null && (
              <span className="inline-flex items-center gap-1 text-xs font-bold text-[#111111] bg-[#D4FF00] px-2.5 py-1 rounded-md tabular-nums">
                <Trophy className="w-3.5 h-3.5" />
                {challengeWpm} MPM
              </span>
            )}
            <button
              type="button"
              onClick={() => {
                setChallengeIndex((i) => (i + 1) % CHALLENGE_PHRASES.length);
                onChange('');
                setChallengeStartTime(null);
                setChallengeWpm(null);
              }}
              className="min-h-[34px] px-2.5 py-1 text-xs font-semibold text-[#111111] bg-black/[0.06] hover:bg-black/[0.1] rounded-md inline-flex items-center gap-1 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Suivant
            </button>
          </div>
        </div>
      )}

      {/* Contextual Sub-Panels (Emoji / Theme / Snippets / Translate) OR Main Keyboard Keys */}
      {activePanel === 'emoji' ? (
        <div className="p-2.5 sm:p-3">
          <div className="grid grid-cols-8 gap-1.5 mb-2.5">
            {EMOJI_LIST.map((emoji) => (
              <button
                key={emoji}
                type="button"
                onClick={() => insertCharacter(emoji, 'letter')}
                className="h-11 bg-white rounded-lg keycap-shadow text-xl flex items-center justify-center active:scale-95 transition-transform cursor-pointer"
              >
                {emoji}
              </button>
            ))}
          </div>
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className={`h-11 px-5 rounded-lg font-bold text-sm text-[#2D2D2F] keycap-shadow cursor-pointer ${funcKeyBg}`}
            >
              ABC
            </button>
            <button
              type="button"
              onClick={() => insertCharacter(' ', 'space')}
              className="flex-1 h-11 bg-white rounded-lg keycap-shadow text-sm font-medium text-[#77797E] cursor-pointer"
            >
              {settings.spaceLabel}
            </button>
            <button
              type="button"
              onClick={handleBackspaceOnce}
              aria-label="Effacer"
              className={`h-11 px-4 rounded-lg keycap-shadow flex items-center justify-center cursor-pointer ${funcKeyBg}`}
            >
              <BackspaceIcon />
            </button>
          </div>
        </div>
      ) : activePanel === 'theme' ? (
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#2D2D2F]">
              Finition du modèle Keybord
            </p>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="text-xs font-semibold text-[#111111] underline underline-offset-2 cursor-pointer"
            >
              Fermer
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                {id: 'classic', label: 'Gris Original', swatch: 'bg-[#E5E6E8]'},
                {id: 'slate', label: 'Ardoise Claire', swatch: 'bg-[#DDE1E6]'},
                {id: 'lime', label: 'Teinte Lime', swatch: 'bg-[#ECF5B8]'},
              ] as {id: KeyboardFinish; label: string; swatch: string}[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onUpdateSettings({finish: opt.id})}
                className={`min-h-[60px] p-2.5 rounded-lg bg-white keycap-shadow flex flex-col items-center justify-center gap-1.5 cursor-pointer border-2 transition-colors ${
                  settings.finish === opt.id ? 'border-[#111111]' : 'border-transparent'
                }`}
              >
                <span className={`w-6 h-6 rounded-md border border-black/10 ${opt.swatch}`} />
                <span className="text-xs font-semibold text-[#2D2D2F] whitespace-nowrap">
                  {opt.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : activePanel === 'snippets' ? (
        <div className="p-3 space-y-2">
          <div className="flex items-center justify-between px-0.5">
            <p className="text-xs font-semibold text-[#2D2D2F]">
              Phrases rapides en un toucher
            </p>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="text-xs font-semibold text-[#111111] underline underline-offset-2 cursor-pointer"
            >
              Retour au clavier
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-[192px] overflow-y-auto">
            {QUICK_SNIPPETS.map((snippet) => (
              <button
                key={snippet}
                type="button"
                onClick={() => {
                  playKeyFeedback('letter', settings.soundEnabled, settings.hapticEnabled);
                  const prefix = valueRef.current && !valueRef.current.endsWith(' ') && !valueRef.current.endsWith('\n') ? ' ' : '';
                  onChange(valueRef.current + prefix + snippet);
                  setActivePanel('none');
                }}
                className="min-h-[44px] px-3 py-2 bg-white rounded-lg keycap-shadow text-left text-xs font-medium text-[#2D2D2F] hover:bg-neutral-50 active:scale-[0.99] transition-transform cursor-pointer truncate"
              >
                {snippet}
              </button>
            ))}
          </div>
        </div>
      ) : activePanel === 'translate' ? (
        <div className="p-3.5 space-y-3">
          <div className="flex items-center justify-between">
            <p className="text-xs font-semibold text-[#2D2D2F]">
              Disposition et langue de la barre espace
            </p>
            <button
              type="button"
              onClick={() => setActivePanel('none')}
              className="text-xs font-semibold text-[#111111] underline underline-offset-2 cursor-pointer"
            >
              Fermer
            </button>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {(['azerty', 'qwerty'] as KeyboardLayout[]).map((lay) => (
              <button
                key={lay}
                type="button"
                onClick={() => onUpdateSettings({layout: lay})}
                className={`min-h-[44px] px-3 rounded-lg bg-white keycap-shadow text-xs font-bold uppercase flex items-center justify-between cursor-pointer border-2 ${
                  settings.layout === lay ? 'border-[#111111]' : 'border-transparent'
                }`}
              >
                <span>{lay === 'azerty' ? 'AZERTY (FR)' : 'QWERTY'}</span>
                {settings.layout === lay && <Check className="w-4 h-4" />}
              </button>
            ))}
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
            {(['Français (FR)', 'English', 'Bahasa Indonesia', 'Keybord'] as SpacebarLanguage[]).map(
              (lang) => (
                <button
                  key={lang}
                  type="button"
                  onClick={() => {
                    onUpdateSettings({spaceLabel: lang});
                    setActivePanel('none');
                  }}
                  className={`min-h-[42px] px-2.5 rounded-lg bg-white keycap-shadow text-xs font-semibold flex items-center justify-center gap-1 cursor-pointer border-2 ${
                    settings.spaceLabel === lang ? 'border-[#111111]' : 'border-transparent'
                  }`}
                >
                  <span className="truncate">{lang}</span>
                </button>
              )
            )}
          </div>
        </div>
      ) : (
        /* Main Tactile Keyboard Surface — faithful to Image 2, full normal mobile size edge-to-edge */
        <div className="relative px-[4px] sm:px-2.5 pt-2.5 pb-3 space-y-[8px]">
          {/* Quick French Accent Overlay for long-press/right-click on A, E, U, I, O, C, Y */}
          {accentMenuKey && ACCENT_VARIANTS[accentMenuKey] && (
            <div className="flex items-center justify-center gap-1.5 pb-1">
              {ACCENT_VARIANTS[accentMenuKey].map((accentChar) => {
                const displayAccent = isUpper && /^\p{L}$/u.test(accentChar) ? accentChar.toUpperCase() : accentChar;
                return (
                  <button
                    key={accentChar}
                    type="button"
                    onClick={() => insertCharacter(accentChar, 'letter')}
                    className="w-11 h-11 bg-white rounded-lg keycap-shadow font-bold text-lg text-[#111111] border border-black/15 flex items-center justify-center active:scale-95 cursor-pointer"
                  >
                    {displayAccent}
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setAccentMenuKey(null)}
                aria-label="Fermer les accents"
                className="h-11 px-2.5 bg-black/10 rounded-lg text-xs font-bold text-[#2D2D2F] cursor-pointer"
              >
                ✕
              </button>
            </div>
          )}

          {/* Quick Punctuation Overlay for long-press/tap on , or . */}
          {punctMenu && (
            <div className="flex items-center justify-center gap-1.5 pb-1">
              {(punctMenu === 'comma' ? [',', ';', ':', "'", '"'] : ['.', '?', '!', '-', '/']).map(
                (symbol) => (
                  <button
                    key={symbol}
                    type="button"
                    onClick={() => insertCharacter(symbol, 'letter')}
                    className="w-11 h-11 bg-white rounded-lg keycap-shadow font-bold text-base text-[#2D2D2F] flex items-center justify-center active:scale-95 cursor-pointer"
                  >
                    {symbol}
                  </button>
                )
              )}
            </div>
          )}

          {/* Row 1 */}
          <div className="flex items-center gap-[5px] sm:gap-[6px]">
            {activeRows[0].map((char) => {
              const display = isUpper ? char.toUpperCase() : layer === 'letters' ? char.toLowerCase() : char;
              const isPreviewing = pressedKey === display;
              const accentHint = layer === 'letters' && settings.layout === 'azerty' ? ACCENT_HINTS[char] : undefined;
              return (
                <button
                  key={char}
                  type="button"
                  onMouseDown={() => startAccentLongPress(char)}
                  onMouseUp={cancelAccentLongPress}
                  onMouseLeave={cancelAccentLongPress}
                  onTouchStart={() => startAccentLongPress(char)}
                  onTouchEnd={cancelAccentLongPress}
                  onTouchCancel={cancelAccentLongPress}
                  onContextMenu={(e) => {
                    if (layer === 'letters' && ACCENT_VARIANTS[char]) {
                      e.preventDefault();
                      setAccentMenuKey(char);
                    }
                  }}
                  onClick={() => handleLetterTap(char)}
                  className="relative flex-1 h-[50px] sm:h-[56px] bg-white active:bg-[#F1F2F4] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center text-[#2D2D2F] font-extrabold text-[20px] sm:text-[22px] leading-none transition-transform active:translate-y-[1px] cursor-pointer"
                >
                  {isPreviewing && (
                    <span className="absolute -top-12 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-xl shadow-md border border-black/10 flex items-center justify-center text-2xl font-extrabold text-[#111111] pointer-events-none z-20">
                      {display}
                    </span>
                  )}
                  {accentHint && (
                    <span className="absolute top-1 right-1 text-[9px] font-bold text-[#9A9CA2] leading-none pointer-events-none">
                      {isUpper ? accentHint.toUpperCase() : accentHint}
                    </span>
                  )}
                  {display}
                </button>
              );
            })}
          </div>

          {/* Row 2 */}
          <div
            className={`flex items-center gap-[5px] sm:gap-[6px] ${
              activeRows[1].length === 9 ? 'px-[4.8%]' : ''
            }`}
          >
            {activeRows[1].map((char) => {
              const display = isUpper ? char.toUpperCase() : layer === 'letters' ? char.toLowerCase() : char;
              const isPreviewing = pressedKey === display;
              return (
                <button
                  key={char}
                  type="button"
                  onClick={() => handleLetterTap(char)}
                  className="relative flex-1 h-[50px] sm:h-[56px] bg-white active:bg-[#F1F2F4] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center text-[#2D2D2F] font-extrabold text-[20px] sm:text-[22px] leading-none transition-transform active:translate-y-[1px] cursor-pointer"
                >
                  {isPreviewing && (
                    <span className="absolute -top-12 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-xl shadow-md border border-black/10 flex items-center justify-center text-2xl font-extrabold text-[#111111] pointer-events-none z-20">
                      {display}
                    </span>
                  )}
                  {display}
                </button>
              );
            })}
          </div>

          {/* Row 3: Shift + Row 3 letters + Backspace */}
          <div className="flex items-center gap-[5px] sm:gap-[6px]">
            <button
              type="button"
              onClick={handleShiftPress}
              aria-label={layer === 'letters' ? 'Majuscule' : 'Page de symboles suivante'}
              className={`flex-[1.42] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              {layer === 'letters' ? (
                <div className="flex flex-col items-center justify-center">
                  <svg width="21" height="21" viewBox="0 0 24 24" fill="none">
                    <path
                      d="M12 4.5L4.5 12.5H9V18.5H15V12.5H19.5L12 4.5Z"
                      fill={shiftMode !== 'off' ? '#4F5156' : 'none'}
                      stroke="#4F5156"
                      strokeWidth="1.9"
                      strokeLinejoin="round"
                    />
                  </svg>
                  {shiftMode === 'caps' && (
                    <span className="w-3 h-[2px] bg-[#2D2D2F] rounded-full -mt-0.5" />
                  )}
                </div>
              ) : (
                <span className="text-xs font-extrabold text-[#2D2D2F]">
                  {layer === 'sym1' ? '1/2' : '2/2'}
                </span>
              )}
            </button>

            {activeRows[2].map((char) => {
              const display = isUpper ? char.toUpperCase() : layer === 'letters' ? char.toLowerCase() : char;
              const isPreviewing = pressedKey === display;
              const accentHint = layer === 'letters' && settings.layout === 'azerty' ? ACCENT_HINTS[char] : undefined;
              return (
                <button
                  key={char}
                  type="button"
                  onMouseDown={() => startAccentLongPress(char)}
                  onMouseUp={cancelAccentLongPress}
                  onMouseLeave={cancelAccentLongPress}
                  onTouchStart={() => startAccentLongPress(char)}
                  onTouchEnd={cancelAccentLongPress}
                  onTouchCancel={cancelAccentLongPress}
                  onContextMenu={(e) => {
                    if (layer === 'letters' && ACCENT_VARIANTS[char]) {
                      e.preventDefault();
                      setAccentMenuKey(char);
                    }
                  }}
                  onClick={() => handleLetterTap(char)}
                  className="relative flex-1 h-[50px] sm:h-[56px] bg-white active:bg-[#F1F2F4] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center text-[#2D2D2F] font-extrabold text-[20px] sm:text-[22px] leading-none transition-transform active:translate-y-[1px] cursor-pointer"
                >
                  {isPreviewing && (
                    <span className="absolute -top-12 left-1/2 -translate-x-1/2 w-12 h-12 bg-white rounded-xl shadow-md border border-black/10 flex items-center justify-center text-2xl font-extrabold text-[#111111] pointer-events-none z-20">
                      {display}
                    </span>
                  )}
                  {accentHint && (
                    <span className="absolute top-1 right-1 text-[9px] font-bold text-[#9A9CA2] leading-none pointer-events-none">
                      {isUpper ? accentHint.toUpperCase() : accentHint}
                    </span>
                  )}
                  {display}
                </button>
              );
            })}

            <button
              type="button"
              onMouseDown={startBackspaceHold}
              onMouseUp={stopBackspaceHold}
              onMouseLeave={stopBackspaceHold}
              onTouchStart={(e) => {
                e.preventDefault();
                startBackspaceHold();
              }}
              onTouchEnd={stopBackspaceHold}
              onTouchCancel={stopBackspaceHold}
              aria-label="Effacer"
              className={`flex-[1.42] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              <BackspaceIcon />
            </button>
          </div>

          {/* Row 4: Sym (with tiny gear) + , (with ...) + Spacebar + . (with ...) + Return */}
          <div className="flex items-center gap-[5px] sm:gap-[6px]">
            {/* Sym key with tiny top-right gear */}
            <button
              type="button"
              onClick={handleSymPress}
              onContextMenu={(e) => {
                e.preventDefault();
                onOpenSettings?.();
              }}
              aria-label={layer === 'letters' ? 'Symboles et chiffres' : 'Lettres'}
              className={`relative flex-[1.35] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              <span className="text-[14px] sm:text-[15px] font-bold text-[#2D2D2F]">
                {layer === 'letters' ? 'Sym' : 'ABC'}
              </span>
              {/* Tiny gear icon at top-right matching Image 2 */}
              <svg
                width="10"
                height="10"
                viewBox="0 0 24 24"
                fill="#8A8D93"
                className="absolute top-1.5 right-1.5 pointer-events-none"
                aria-hidden="true"
              >
                <path d="M19.4 13a7.7 7.7 0 0 0 .1-1 7.7 7.7 0 0 0-.1-1l2-1.6a.5.5 0 0 0 .1-.6l-1.9-3.3a.5.5 0 0 0-.6-.2l-2.4 1a7.4 7.4 0 0 0-1.7-1l-.4-2.5a.5.5 0 0 0-.5-.4h-3.8a.5.5 0 0 0-.5.4l-.4 2.5a7.4 7.4 0 0 0-1.7 1l-2.4-1a.5.5 0 0 0-.6.2L2.5 8.8a.5.5 0 0 0 .1.6l2 1.6a7.7 7.7 0 0 0-.1 1 7.7 7.7 0 0 0 .1 1l-2 1.6a.5.5 0 0 0-.1.6l1.9 3.3a.5.5 0 0 0 .6.2l2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5a.5.5 0 0 0 .5.4h3.8a.5.5 0 0 0 .5-.4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1a.5.5 0 0 0 .6-.2l1.9-3.3a.5.5 0 0 0-.1-.6l-2-1.6ZM12 15.5A3.5 3.5 0 1 1 12 8.5a3.5 3.5 0 0 1 0 7Z" />
              </svg>
            </button>

            {/* Comma key with top-right ... */}
            <button
              type="button"
              onClick={() => insertCharacter(',', 'letter')}
              onContextMenu={(e) => {
                e.preventDefault();
                setPunctMenu((p) => (p === 'comma' ? null : 'comma'));
              }}
              aria-label="Virgule"
              className={`relative flex-[0.95] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              <span className="text-[20px] font-bold text-[#2D2D2F] leading-none pb-1">,</span>
              <span className="absolute top-1 right-1.5 text-[9px] font-bold tracking-widest text-[#6D7075] leading-none">
                ...
              </span>
            </button>

            {/* Spacebar */}
            <button
              type="button"
              onClick={() => insertCharacter(' ', 'space')}
              aria-label="Espace"
              className="flex-[4.6] h-[50px] sm:h-[56px] bg-white active:bg-[#F1F2F4] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer px-2"
            >
              <span className="text-[13px] sm:text-[14px] font-semibold text-[#77797E] truncate">
                {settings.spaceLabel}
              </span>
            </button>

            {/* Period key with top-right ... */}
            <button
              type="button"
              onClick={() => insertCharacter('.', 'letter')}
              onContextMenu={(e) => {
                e.preventDefault();
                setPunctMenu((p) => (p === 'dot' ? null : 'dot'));
              }}
              aria-label="Point"
              className={`relative flex-[0.95] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              <span className="text-[20px] font-bold text-[#2D2D2F] leading-none pb-1">.</span>
              <span className="absolute top-1 right-1.5 text-[9px] font-bold tracking-widest text-[#6D7075] leading-none">
                ...
              </span>
            </button>

            {/* Enter / Return key */}
            <button
              type="button"
              onClick={() => insertCharacter('\n', 'enter')}
              aria-label="Entrée"
              className={`flex-[1.42] h-[50px] sm:h-[56px] rounded-[7px] sm:rounded-[8px] keycap-shadow flex items-center justify-center transition-transform active:translate-y-[1px] cursor-pointer ${funcKeyBg}`}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#4F5156" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round">
                <path d="M19 6.5V12.5C19 13.6 18.1 14.5 17 14.5H5.5" />
                <path d="M9 11L5.5 14.5L9 18" />
              </svg>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function BackspaceIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#4F5156" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9.5 6.5H19C19.8 6.5 20.5 7.2 20.5 8V16C20.5 16.8 19.8 17.5 19 17.5H9.5L4 12L9.5 6.5Z" />
      <path d="M12.2 10L16 13.8" />
      <path d="M16 10L12.2 13.8" />
    </svg>
  );
}
