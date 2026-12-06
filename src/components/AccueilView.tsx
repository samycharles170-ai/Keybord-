import {useState} from 'react';
import {Check, Copy, Share2, Trash2} from 'lucide-react';
import {KeyboardSettings} from '../types/keyboard';
import {KeybordSurface} from './KeybordSurface';
import {PWAInstallButton} from './PWAInstallButton';

interface AccueilViewProps {
  text: string;
  onChangeText: (next: string) => void;
  settings: KeyboardSettings;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onOpenSettings: () => void;
}

export function AccueilView({
  text,
  onChangeText,
  settings,
  onUpdateSettings,
  onOpenSettings,
}: AccueilViewProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      const el = document.createElement('textarea');
      el.value = text;
      document.body.appendChild(el);
      el.select();
      document.execCommand('copy');
      document.body.removeChild(el);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleShare = async () => {
    if (!text) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({text});
      } catch {
        // User cancelled share
      }
    } else {
      await handleCopy();
    }
  };

  return (
    <div className="min-h-[calc(100dvh-74px)] w-full flex flex-col justify-between bg-white">
      {/* Upper Workspace: Header, Modèle Title & Live Typing Composer */}
      <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 pt-4 sm:pt-6 pb-3 flex-1 flex flex-col justify-between gap-4">
        <div className="space-y-4">
          <header className="flex items-center justify-between gap-4">
            <span
              className="text-xl font-bold tracking-tight text-[#111111] whitespace-nowrap shrink-0"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Keybord
            </span>
            <PWAInstallButton variant="compact" />
          </header>

          <div className="flex items-baseline justify-between gap-4">
            <h1
              className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#111111]"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Modèle
            </h1>
            <span className="text-xs font-medium text-neutral-500">
              {settings.layout === 'azerty'
                ? 'Modèle Français (FR) · AZERTY'
                : '1 modèle disponible · QWERTY'}
            </span>
          </div>
        </div>

        {/* Live Composer */}
        <div className="flex-1 flex flex-col justify-between bg-[#FAFAFA] border border-neutral-200 rounded-xl px-3.5 pt-3 pb-2.5 min-h-[116px]">
          <textarea
            value={text}
            onChange={(e) => onChangeText(e.target.value)}
            inputMode="none"
            placeholder="Tapez directement sur le clavier ci-dessous..."
            aria-label="Zone de saisie Keybord"
            className="w-full flex-1 bg-transparent text-[#111111] placeholder:text-neutral-400 text-base sm:text-lg font-medium leading-relaxed resize-none focus:outline-none"
          />
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-neutral-200/70">
            <span className="text-xs text-neutral-500 tabular-nums">
              {text.length} caractère{text.length > 1 ? 's' : ''}
            </span>

            <div className="flex items-center gap-1.5">
              {text.length > 0 && (
                <button
                  type="button"
                  onClick={() => onChangeText('')}
                  aria-label="Effacer le texte"
                  className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-neutral-600 hover:text-[#111111] hover:bg-neutral-200/60 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Effacer</span>
                </button>
              )}

              <button
                type="button"
                onClick={handleShare}
                disabled={!text}
                aria-label="Envoyer vers une autre application"
                className="min-h-[38px] px-2.5 py-1.5 text-xs font-medium text-neutral-700 hover:text-[#111111] hover:bg-neutral-200/60 disabled:opacity-40 rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Envoyer</span>
              </button>

              <button
                type="button"
                onClick={handleCopy}
                disabled={!text}
                className={`min-h-[38px] px-3 py-1.5 text-xs font-semibold rounded-lg inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap disabled:opacity-40 ${
                  copied
                    ? 'bg-[#D4FF00] text-[#111111]'
                    : 'bg-[#111111] text-white hover:bg-[#222222]'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>Copié</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copier</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Full-Size Edge-to-Edge Keybord Surface touching the screen edges */}
      <section aria-label="Modèle de clavier Keybord" className="w-full max-w-4xl mx-auto pb-[68px]">
        <KeybordSurface
          value={text}
          onChange={onChangeText}
          settings={settings}
          onUpdateSettings={onUpdateSettings}
          onOpenSettings={onOpenSettings}
        />
      </section>
    </div>
  );
}
