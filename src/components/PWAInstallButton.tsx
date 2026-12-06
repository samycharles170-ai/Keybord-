import {useState} from 'react';
import {Check, Copy, Download, Share, X} from 'lucide-react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
}

export function PWAInstallButton({variant = 'compact'}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);

  if (isInstalled) {
    if (variant === 'full') {
      return (
        <div className="w-full min-h-[48px] px-4 py-3 bg-[#F8FAEB] border border-[#D4FF00] rounded-xl flex items-center justify-center gap-2 text-sm font-semibold text-[#111111]">
          <Check className="w-4 h-4" />
          <span>Application Keybord installée</span>
        </div>
      );
    }
    return null;
  }

  const handleClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) return;
    }
    setShowGuide(true);
  };

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedUrl(true);
      window.setTimeout(() => setCopiedUrl(false), 1800);
    } catch {
      // Ignore clipboard error
    }
  };

  return (
    <>
      {variant === 'full' ? (
        <button
          type="button"
          onClick={handleClick}
          className="w-full min-h-[50px] px-5 py-3 bg-[#111111] text-white hover:bg-[#222222] active:scale-[0.99] rounded-xl text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all cursor-pointer whitespace-nowrap"
        >
          <Download className="w-4 h-4" />
          <span>Installer l&apos;application Keybord</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="min-h-[40px] px-3.5 py-2 bg-[#111111] text-white hover:bg-[#222222] active:scale-[0.98] rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Installer</span>
        </button>
      )}

      {showGuide && (
        <div
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-install-title"
        >
          <div className="w-full sm:max-w-md bg-white rounded-t-3xl sm:rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2
                  id="pwa-install-title"
                  className="text-xl font-bold text-[#111111]"
                  style={{fontFamily: 'var(--font-display)'}}
                >
                  Installer Keybord
                </h2>
                <p className="text-sm text-neutral-600 mt-1">
                  Ajoutez Keybord sur l&apos;écran d&apos;accueil pour l&apos;ouvrir en plein écran, même hors ligne.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fermer"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl hover:bg-neutral-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {isIOS ? (
              <ol className="space-y-2.5 text-sm text-neutral-700">
                <li className="p-3.5 bg-[#FAFAFA] border border-neutral-200 rounded-xl flex items-start gap-2.5">
                  <Share className="w-4 h-4 mt-0.5 text-[#111111] shrink-0" />
                  <span>
                    <strong className="text-[#111111]">1.</strong> Ouvrez cette page dans{' '}
                    <strong className="text-[#111111]">Safari</strong> puis touchez le bouton{' '}
                    <strong className="text-[#111111]">Partager</strong>.
                  </span>
                </li>
                <li className="p-3.5 bg-[#FAFAFA] border border-neutral-200 rounded-xl">
                  <strong className="text-[#111111]">2.</strong> Faites défiler et sélectionnez{' '}
                  <strong className="text-[#111111]">Sur l&apos;écran d&apos;accueil</strong>, puis confirmez{' '}
                  <strong className="text-[#111111]">Ajouter</strong>.
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-sm text-neutral-700">
                <li className="p-3.5 bg-[#FAFAFA] border border-neutral-200 rounded-xl">
                  <strong className="text-[#111111]">1.</strong> Ouvrez le lien de l&apos;application directement dans{' '}
                  <strong className="text-[#111111]">Chrome</strong> ou <strong className="text-[#111111]">Edge</strong> (en dehors d&apos;un aperçu intégré).
                </li>
                <li className="p-3.5 bg-[#FAFAFA] border border-neutral-200 rounded-xl">
                  <strong className="text-[#111111]">2.</strong> Touchez <strong className="text-[#111111]">⋮ → Installer l&apos;application</strong> (ou Ajouter à l&apos;écran d&apos;accueil).
                </li>
              </ol>
            )}

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={handleCopyUrl}
                className="flex-1 min-h-[46px] px-4 py-2.5 border border-neutral-300 text-[#111111] font-semibold text-xs sm:text-sm rounded-xl hover:bg-neutral-50 inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                {copiedUrl ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                <span>{copiedUrl ? 'Lien copié' : 'Copier le lien'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                className="flex-1 min-h-[46px] px-4 py-2.5 bg-[#111111] text-white font-semibold text-xs sm:text-sm rounded-xl hover:bg-[#222222] cursor-pointer whitespace-nowrap"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
