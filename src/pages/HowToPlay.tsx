import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

const STEPS = [
  { icon: '📖', text: 'Every disaster contains real-life situations. Read carefully.' },
  { icon: '🧭', text: 'Every choice has consequences — the story changes with you.' },
  { icon: '⭐', text: 'Correct choices reward Rescue Points (RP).' },
  { icon: '🔁', text: 'Wrong choices show what could happen and let you try again.' },
  { icon: '🏆', text: 'Learn. Explore. Replay. Become disaster ready.' },
];

export default function HowToPlay() {
  const navigate = useNavigate();
  return (
    <div className="h-full w-full flex flex-col items-center justify-center px-6 bg-noise">
      <h2 className="font-[var(--font-heading)] text-3xl font-bold mb-8">How To Play</h2>
      <div className="flex flex-col gap-4 max-w-xl w-full">
        {STEPS.map((s, i) => (
          <motion.div
            key={s.text}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12 }}
            className="glass rounded-xl p-4 flex items-center gap-4"
          >
            <div className="text-2xl">{s.icon}</div>
            <p className="text-sm text-white/80">{s.text}</p>
          </motion.div>
        ))}
      </div>
      <button
        onClick={() => navigate('/disasters')}
        className="mt-10 rounded-xl px-8 py-3 font-semibold bg-[#3b82f6] shadow-[0_0_30px_-8px_#3b82f6]"
      >
        Got it — Let's Play
      </button>
    </div>
  );
}
