import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { DISASTERS } from '../data/disasters';
import { useGameStore } from '../store/gameStore';

export default function DisasterSelect() {
  const navigate = useNavigate();
  const isDisasterUnlocked = useGameStore((s) => s.isDisasterUnlocked);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center px-6 bg-noise">
      <button onClick={() => navigate('/')} className="absolute top-6 left-6 text-white/50 hover:text-white text-sm">
        ← Back
      </button>
      <h2 className="font-[var(--font-heading)] text-3xl font-bold mb-8">Choose a Disaster</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl w-full">
        {DISASTERS.map((d, i) => {
          const unlocked = d.id === 'flood' ? true : isDisasterUnlocked(d.id);
          return (
            <motion.button
              key={d.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={unlocked ? { y: -5, scale: 1.03 } : {}}
              disabled={!unlocked}
              onClick={() => unlocked && navigate(`/disasters/${d.id}`)}
              className={`glass rounded-2xl p-6 flex flex-col items-center gap-2 relative overflow-hidden ${
                unlocked ? 'cursor-pointer' : 'opacity-50 cursor-not-allowed'
              }`}
              style={{ boxShadow: unlocked ? `0 0 30px -12px ${d.accent}` : undefined }}
            >
              <div className="text-4xl">{d.icon}</div>
              <div className="font-semibold">{d.name}</div>
              {!unlocked && (
                <div className="mt-1 flex flex-col items-center gap-1">
                  <span className="text-lg">🔒</span>
                  <span className="text-[10px] text-white/40 leading-tight">Complete prior disasters<br />to unlock</span>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
