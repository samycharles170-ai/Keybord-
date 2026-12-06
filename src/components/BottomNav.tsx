import {Home, Settings} from 'lucide-react';
import {NavTab} from '../types/keyboard';

interface BottomNavProps {
  activeTab: NavTab;
  onSelectTab: (tab: NavTab) => void;
}

export function BottomNav({activeTab, onSelectTab}: BottomNavProps) {
  return (
    <footer className="fixed bottom-0 left-0 right-0 z-40 px-2 pb-2 pt-1 pointer-events-none">
      <nav
        aria-label="Navigation principale"
        className="pointer-events-auto max-w-4xl mx-auto bg-white border border-neutral-300 shadow-[0_-2px_16px_rgba(0,0,0,0.06)] rounded-none grid grid-cols-2 divide-x divide-neutral-200"
      >
        <button
          type="button"
          onClick={() => onSelectTab('accueil')}
          aria-current={activeTab === 'accueil' ? 'page' : undefined}
          className={`relative min-h-[56px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'accueil'
              ? 'bg-[#F8FAEB] text-[#111111]'
              : 'bg-white text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          {activeTab === 'accueil' && (
            <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#D4FF00]" aria-hidden="true" />
          )}
          <Home className="w-5 h-5" strokeWidth={activeTab === 'accueil' ? 2.3 : 1.8} />
          <span className={`text-[12px] leading-none ${activeTab === 'accueil' ? 'font-bold' : 'font-medium'}`}>
            Accueil
          </span>
        </button>

        <button
          type="button"
          onClick={() => onSelectTab('parametres')}
          aria-current={activeTab === 'parametres' ? 'page' : undefined}
          className={`relative min-h-[56px] flex flex-col items-center justify-center gap-1 transition-colors cursor-pointer whitespace-nowrap ${
            activeTab === 'parametres'
              ? 'bg-[#F8FAEB] text-[#111111]'
              : 'bg-white text-neutral-500 hover:text-neutral-800 hover:bg-neutral-50'
          }`}
        >
          {activeTab === 'parametres' && (
            <span className="absolute top-0 left-0 right-0 h-[3px] bg-[#D4FF00]" aria-hidden="true" />
          )}
          <Settings className="w-5 h-5" strokeWidth={activeTab === 'parametres' ? 2.3 : 1.8} />
          <span className={`text-[12px] leading-none ${activeTab === 'parametres' ? 'font-bold' : 'font-medium'}`}>
            Paramètres
          </span>
        </button>
      </nav>
    </footer>
  );
}
