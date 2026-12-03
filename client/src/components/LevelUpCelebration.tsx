import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { useGame } from '../contexts/GameContext';
import PixelSoldierAvatar from './PixelSoldierAvatar';

// Staff "call signs" earned as the player levels. Purely cosmetic flavor.
const TITLES: [number, string][] = [
  [1, 'FNG ON THE STAFF'],
  [2, 'SLIDE MONKEY'],
  [3, 'RUNNING ESTIMATE KEEPER'],
  [4, 'LOGSTAT WHISPERER'],
  [5, 'CONVOY WRANGLER'],
  [6, 'MDMP OPERATOR'],
  [8, 'SUSTAINMENT SAGE'],
  [10, 'BATTALION LEGEND'],
];

export function titleForLevel(level: number) {
  let t = TITLES[0][1];
  for (const [min, name] of TITLES) if (level >= min) t = name;
  return t;
}

const SPARKS = Array.from({ length: 14 }, (_, i) => i);
const SPARK_COLORS = ['#F5C842', '#22d3ee', '#4ade80', '#fb923c', '#a78bfa'];

/** Full-screen celebration whenever the player's level goes up, wherever the XP came from. */
export default function LevelUpCelebration() {
  const { state } = useGame();
  const reduce = useReducedMotion();
  const lastLevel = useRef(state.level);
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    if (state.level > lastLevel.current) setShown(state.level);
    lastLevel.current = state.level;
  }, [state.level]);

  useEffect(() => {
    if (shown === null) return;
    const t = window.setTimeout(() => setShown(null), 3600);
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape' || e.key === 'Enter') setShown(null); };
    window.addEventListener('keydown', onKey);
    return () => { window.clearTimeout(t); window.removeEventListener('keydown', onKey); };
  }, [shown]);

  return (
    <AnimatePresence>
      {shown !== null && (
        <motion.div
          key="levelup"
          role="alertdialog"
          aria-live="assertive"
          aria-label={`Level up: level ${shown}`}
          className="fixed inset-0 z-[90] grid place-items-center bg-black/70 backdrop-blur-sm px-6"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setShown(null)}
        >
          <motion.div
            className="relative mil-card mil-card-gold w-full max-w-xs p-6 text-center overflow-visible"
            initial={reduce ? false : { scale: 0.6, y: 30 }}
            animate={{ scale: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 18 }}
          >
            {!reduce && SPARKS.map(i => {
              const angle = (i / SPARKS.length) * Math.PI * 2;
              return (
                <motion.span
                  key={i}
                  aria-hidden
                  className="absolute left-1/2 top-1/3 block w-2 h-2"
                  style={{ background: SPARK_COLORS[i % SPARK_COLORS.length] }}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 1 }}
                  animate={{ x: Math.cos(angle) * 150, y: Math.sin(angle) * 120, opacity: 0, scale: 0.4 }}
                  transition={{ duration: 1.1, ease: 'easeOut', delay: 0.1 }}
                />
              );
            })}
            <div className="text-[10px] mono tracking-[0.35em] text-yellow-400/70 mb-2">// PROMOTION BOARD</div>
            <div className="text-4xl font-black text-yellow-400 glow-gold" style={{ fontFamily: 'Rajdhani, sans-serif' }}>LEVEL UP!</div>
            <div className="flex justify-center my-4">
              <PixelSoldierAvatar avatar={state.avatar} cosmeticId={state.activeCosmeticId} chaos={0} size="md" rank={state.player?.rank} />
            </div>
            <div className="text-6xl font-black text-slate-100 leading-none mono">{shown}</div>
            <div className="mt-2 text-xs font-bold text-cyan-300 mono tracking-[0.15em]">{titleForLevel(shown)}</div>
            <div className="mt-4 text-[10px] text-slate-500 mono">TAP TO CONTINUE</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
