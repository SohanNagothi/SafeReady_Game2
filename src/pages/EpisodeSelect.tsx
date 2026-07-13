import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { getDisaster } from '../data/disasters';
import { useGameStore } from '../store/gameStore';

export default function EpisodeSelect() {
  const { disasterId } = useParams();
  const navigate = useNavigate();
  const disaster = getDisaster(disasterId ?? '');
  const isEpisodeUnlocked = useGameStore((s) => s.isEpisodeUnlocked);
  const highestRP = useGameStore((s) => s.highestRP);
  const completed = useGameStore((s) => s.completedEpisodes);

  if (!disaster) return null;

  return (
    <div className="h-full w-full flex flex-col items-center justify-center px-6 bg-noise">
      <button
        onClick={() => navigate('/disasters')}
        className="absolute top-6 left-6 text-white/50 hover:text-white text-sm"
      >
        ← Back
      </button>
      <h2 className="font-[var(--font-heading)] text-3xl font-bold mb-1">
        {disaster.icon} {disaster.name}
      </h2>
      <p className="text-white/40 text-sm mb-8">Choose an episode</p>

      <div className="flex flex-col gap-4 max-w-md w-full">
        {disaster.episodes.map((ep, i) => {
          const unlocked = disaster.id === 'flood' ? isEpisodeUnlocked(disaster.id, ep.number) || ep.number === 1 : isEpisodeUnlocked(disaster.id, ep.number);
          const isDone = completed[disaster.id]?.includes(ep.number);
          const rp = highestRP[`${disaster.id}-${ep.number}`] ?? 0;
          return (
            <motion.button
              key={ep.number}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              disabled={!unlocked}
              onClick={() => unlocked && navigate(`/story/${disaster.id}/${ep.number}`)}
              className={`glass rounded-xl p-5 flex items-center justify-between text-left ${
                unlocked ? '' : 'opacity-50 cursor-not-allowed'
              }`}
              style={{ borderColor: unlocked ? `${disaster.accent}55` : undefined }}
            >
              <div>
                <div className="text-xs text-white/40 mb-1">Episode {ep.number}</div>
                <div className="font-semibold">{unlocked ? ep.title : 'Locked'}</div>
                {isDone && <div className="text-xs text-[#22C55E] mt-1">✓ Completed · Best {rp} RP</div>}
              </div>
              <div className="text-2xl">{unlocked ? (isDone ? '✅' : '▶') : '🔒'}</div>
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
