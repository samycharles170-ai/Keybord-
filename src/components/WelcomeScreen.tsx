import {motion} from 'motion/react';

interface WelcomeScreenProps {
  onConfigure: () => void;
}

export function WelcomeScreen({onConfigure}: WelcomeScreenProps) {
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
          onClick={onConfigure}
          className="w-full sm:w-auto sm:min-w-[300px] min-h-[56px] px-8 py-4 bg-[#111111] text-white font-semibold text-base tracking-[-0.01em] rounded-2xl shadow-lg shadow-black/15 hover:bg-[#222222] active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#111111] whitespace-nowrap"
        >
          Configurer mon clavier
        </button>
      </motion.div>
    </main>
  );
}
