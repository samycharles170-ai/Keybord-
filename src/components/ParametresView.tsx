import {useState} from 'react';
import {Check, Keyboard, MousePointerClick, RotateCcw, Smartphone} from 'lucide-react';
import {
  KeyboardFinish,
  KeyboardLayout,
  KeyboardSettings,
  SpacebarLanguage,
} from '../types/keyboard';
import {PWAInstallButton} from './PWAInstallButton';
import {EnableKeyboardSheet, SelectKeyboardSheet} from './SystemKeyboardSheets';

interface ParametresViewProps {
  settings: KeyboardSettings;
  onUpdateSettings: (patch: Partial<KeyboardSettings>) => void;
  onResetWelcome: () => void;
}

export function ParametresView({
  settings,
  onUpdateSettings,
  onResetWelcome,
}: ParametresViewProps) {
  const [osTab, setOsTab] = useState<'android' | 'ios'>('android');
  const [showEnableSheet, setShowEnableSheet] = useState(false);
  const [showSelectSheet, setShowSelectSheet] = useState(false);

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 pt-5 sm:pt-8 pb-24 space-y-7">
      <header className="flex items-start justify-between gap-4">
        <div>
          <h1
            className="text-2xl sm:text-3xl font-bold tracking-[-0.02em] text-[#111111]"
            style={{fontFamily: 'var(--font-display)'}}
          >
            Paramètres
          </h1>
          <p className="text-sm text-neutral-500 mt-1">
            Personnalisez le comportement et l&apos;apparence de Keybord.
          </p>
        </div>
      </header>

      {/* Section 0: Activer & Sélectionner le clavier */}
      <section className="bg-white border border-neutral-200 rounded-2xl p-4 sm:p-5 space-y-3">
        <div>
          <h2 className="text-base font-bold text-[#111111]">
            Configuration système du clavier
          </h2>
          <p className="text-xs sm:text-sm text-neutral-500 mt-0.5">
            Activez Keybord puis sélectionnez-le dans le sélecteur de clavier du système.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setShowEnableSheet(true)}
            className="min-h-[52px] px-4 py-3 bg-[#FAFAFA] hover:bg-neutral-100 border border-neutral-200 rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <Keyboard className="w-4 h-4 text-[#111111] shrink-0" />
              <span className="text-sm font-semibold text-[#111111] truncate">
                Activer le clavier
              </span>
            </div>
            <span
              className={`shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-md inline-flex items-center gap-1 ${
                settings.isKeyboardEnabled
                  ? 'bg-[#D4FF00] text-[#111111]'
                  : 'bg-neutral-200 text-neutral-700'
              }`}
            >
              {settings.isKeyboardEnabled && <Check className="w-3 h-3" strokeWidth={2.5} />}
              {settings.isKeyboardEnabled ? 'Activé' : 'Configurer'}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!settings.isKeyboardEnabled) {
                setShowEnableSheet(true);
              } else {
                setShowSelectSheet(true);
              }
            }}
            className="min-h-[52px] px-4 py-3 bg-[#111111] hover:bg-[#222222] text-white rounded-xl flex items-center justify-between gap-3 text-left transition-colors cursor-pointer"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <MousePointerClick className="w-4 h-4 text-[#D4FF00] shrink-0" />
              <span className="text-sm font-semibold truncate">
                Sélectionner le clavier
              </span>
            </div>
            <span className="shrink-0 text-[11px] font-bold px-2.5 py-1 rounded-md bg-white/15 text-white">
              {settings.isKeyboardSelected ? 'FR actif' : 'Choisir'}
            </span>
          </button>
        </div>
      </section>

      {/* Section 1: Install & Phone Activation Guide */}
      <section className="bg-[#FAFAFA] border border-neutral-200 rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#D4FF00] text-[#111111] flex items-center justify-center shrink-0">
            <Smartphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-[#111111]">
              Installer et utiliser sur le téléphone
            </h2>
            <p className="text-xs sm:text-sm text-neutral-600 mt-0.5">
              Installez Keybord comme application sur votre écran d&apos;accueil et testez-la hors ligne.
            </p>
          </div>
        </div>

        <PWAInstallButton variant="full" />

        <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-200/70 rounded-xl">
          <button
            type="button"
            onClick={() => setOsTab('android')}
            className={`min-h-[40px] text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              osTab === 'android' ? 'bg-white text-[#111111] shadow-xs' : 'text-neutral-600'
            }`}
          >
            Android
          </button>
          <button
            type="button"
            onClick={() => setOsTab('ios')}
            className={`min-h-[40px] text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              osTab === 'ios' ? 'bg-white text-[#111111] shadow-xs' : 'text-neutral-600'
            }`}
          >
            iPhone (iOS)
          </button>
        </div>

        {osTab === 'android' ? (
          <ol className="space-y-2 text-sm text-neutral-700 leading-relaxed">
            <li>
              <strong className="text-[#111111]">1.</strong> Ouvrez Chrome sur votre téléphone et touchez{' '}
              <span className="font-semibold">⋮ → Ajouter à l&apos;écran d&apos;accueil</span> pour installer l&apos;app Keybord.
            </li>
            <li>
              <strong className="text-[#111111]">2.</strong> Pour gérer les claviers système Android :{' '}
              <span className="font-semibold">Paramètres → Système → Langues et saisie → Clavier à l&apos;écran</span>.
            </li>
            <li>
              <strong className="text-[#111111]">3.</strong> Depuis l&apos;onglet Accueil, tapez sur le modèle Keybord puis appuyez sur{' '}
              <span className="font-semibold">Copier</span> ou <span className="font-semibold">Envoyer</span>.
            </li>
          </ol>
        ) : (
          <ol className="space-y-2 text-sm text-neutral-700 leading-relaxed">
            <li>
              <strong className="text-[#111111]">1.</strong> Ouvrez Safari sur iPhone et touchez le bouton{' '}
              <span className="font-semibold">Partager → Sur l&apos;écran d&apos;accueil</span>.
            </li>
            <li>
              <strong className="text-[#111111]">2.</strong> Pour gérer les claviers système iOS :{' '}
              <span className="font-semibold">Réglages → Général → Clavier → Claviers</span>.
            </li>
            <li>
              <strong className="text-[#111111]">3.</strong> Utilisez le bouton <span className="font-semibold">Copier</span> ou{' '}
              <span className="font-semibold">Envoyer</span> à l&apos;accueil pour transférer votre texte vers n&apos;importe quelle app.
            </li>
          </ol>
        )}
      </section>

      {/* Section 2: Layout & Language */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-[#111111] px-1">
          Disposition et langue
        </h2>
        <div className="bg-white border border-neutral-200 rounded-2xl divide-y divide-neutral-100">
          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#111111]">Disposition des touches</p>
              <p className="text-xs text-neutral-500">
                AZERTY français (modèle FR) ou QWERTY international
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 p-1 bg-neutral-100 rounded-xl shrink-0">
              {(['azerty', 'qwerty'] as KeyboardLayout[]).map((lay) => (
                <button
                  key={lay}
                  type="button"
                  onClick={() => onUpdateSettings({layout: lay})}
                  className={`min-h-[40px] px-4 text-xs font-bold uppercase rounded-lg transition-colors cursor-pointer ${
                    settings.layout === lay
                      ? 'bg-[#111111] text-white'
                      : 'text-neutral-600 hover:text-[#111111]'
                  }`}
                >
                  {lay === 'azerty' ? 'AZERTY (FR)' : 'QWERTY'}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#111111]">Texte de la barre d&apos;espace</p>
              <p className="text-xs text-neutral-500">
                Langue affichée sur la barre d&apos;espace du modèle
              </p>
            </div>
            <div className="grid grid-cols-2 gap-1.5 shrink-0">
              {(['Français (FR)', 'English', 'Bahasa Indonesia', 'Keybord'] as SpacebarLanguage[]).map(
                (lang) => (
                  <button
                    key={lang}
                    type="button"
                    onClick={() => onUpdateSettings({spaceLabel: lang})}
                    className={`min-h-[40px] px-3 text-xs font-semibold rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      settings.spaceLabel === lang
                        ? 'bg-[#111111] text-white border-[#111111]'
                        : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                    }`}
                  >
                    {lang}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <p className="text-sm font-semibold text-[#111111]">Finition du modèle</p>
              <p className="text-xs text-neutral-500">
                Couleur de fond du châssis de Keybord
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {(
                [
                  {id: 'classic', label: 'Original'},
                  {id: 'slate', label: 'Ardoise'},
                  {id: 'lime', label: 'Lime'},
                ] as {id: KeyboardFinish; label: string}[]
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onUpdateSettings({finish: item.id})}
                  className={`min-h-[40px] px-3.5 text-xs font-semibold rounded-lg border transition-colors cursor-pointer ${
                    settings.finish === item.id
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:bg-neutral-50'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Tactile & Typing Toggles */}
      <section className="space-y-3">
        <h2 className="text-sm font-bold text-[#111111] px-1">
          Saisie et retour tactile
        </h2>
        <div className="bg-white border border-neutral-200 rounded-2xl divide-y divide-neutral-100">
          <SettingToggleRow
            title="Son des touches"
            description="Émettre un léger clic audio à chaque pression"
            checked={settings.soundEnabled}
            onToggle={() => onUpdateSettings({soundEnabled: !settings.soundEnabled})}
          />
          <SettingToggleRow
            title="Vibration tactile"
            description="Retour haptique court sur téléphone compatible"
            checked={settings.hapticEnabled}
            onToggle={() => onUpdateSettings({hapticEnabled: !settings.hapticEnabled})}
          />
          <SettingToggleRow
            title="Majuscule automatique"
            description="Active Maj au début d'une nouvelle phrase"
            checked={settings.autoCaps}
            onToggle={() => onUpdateSettings({autoCaps: !settings.autoCaps})}
          />
          <SettingToggleRow
            title="Aperçu des touches"
            description="Affiche la lettre agrandie au moment du toucher"
            checked={settings.keyPreview}
            onToggle={() => onUpdateSettings({keyPreview: !settings.keyPreview})}
          />
        </div>
      </section>

      {/* Reset Onboarding Action */}
      <section className="pt-1">
        <button
          type="button"
          onClick={onResetWelcome}
          className="w-full min-h-[52px] px-4 py-3 bg-white border border-neutral-200 hover:bg-neutral-50 rounded-2xl text-sm font-semibold text-[#111111] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Revoir l&apos;écran de bienvenue</span>
        </button>
      </section>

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
        onSelectKeybord={() => {
          onUpdateSettings({
            isKeyboardSelected: true,
            layout: 'azerty',
            spaceLabel: 'Français (FR)',
          });
          setShowSelectSheet(false);
        }}
        onSelectSystemDefault={() => {
          onUpdateSettings({isKeyboardSelected: false});
          setShowSelectSheet(false);
        }}
        onClose={() => setShowSelectSheet(false)}
      />
    </div>
  );
}

interface SettingToggleRowProps {
  title: string;
  description: string;
  checked: boolean;
  onToggle: () => void;
}

function SettingToggleRow({title, description, checked, onToggle}: SettingToggleRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={onToggle}
      className="w-full min-h-[64px] px-4 py-3 flex items-center justify-between gap-4 text-left hover:bg-neutral-50/70 transition-colors cursor-pointer"
    >
      <div className="min-w-0">
        <p className="text-sm font-semibold text-[#111111]">{title}</p>
        <p className="text-xs text-neutral-500 mt-0.5">{description}</p>
      </div>
      <span
        aria-hidden="true"
        className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-150 ${
          checked ? 'bg-[#111111]' : 'bg-neutral-300'
        }`}
      >
        <span
          className={`inline-block h-5 w-5 transform rounded-full transition-transform duration-150 ${
            checked ? 'translate-x-6 bg-[#D4FF00]' : 'translate-x-1 bg-white'
          }`}
        />
      </span>
    </button>
  );
}
