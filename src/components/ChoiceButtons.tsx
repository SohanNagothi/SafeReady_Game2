import { motion } from 'framer-motion';
import type { Choice } from '../types/story';

interface Props {
  choices: Choice[];
  onSelect: (choice: Choice) => void;
}

const STYLES: Record<string, { border: string; glow: string; label: string }> = {
  bad: { border: 'border-[#EF4444]/40', glow: 'hover:shadow-[0_0_25px_-5px_#EF4444]', label: 'text-[#EF4444]' },
  medium: { border: 'border-[#F59E0B]/40', glow: 'hover:shadow-[0_0_25px_-5px_#F59E0B]', label: 'text-[#F59E0B]' },
  good: { border: 'border-[#22C55E]/40', glow: 'hover:shadow-[0_0_25px_-5px_#22C55E]', label: 'text-[#22C55E]' },
  mb: { border: 'border-[#EF4444]/40', glow: 'hover:shadow-[0_0_25px_-5px_#EF4444]', label: 'text-[#EF4444]' },
  mc: { border: 'border-[#22C55E]/40', glow: 'hover:shadow-[0_0_25px_-5px_#22C55E]', label: 'text-[#22C55E]' },
};

export default function ChoiceButtons({ choices, onSelect }: Props) {
  return (
    <div className="grid gap-3 md:grid-cols-3">
      {choices.map((choice, i) => {
        const style = STYLES[choice.type ?? 'medium'] ?? STYLES.medium;
        return (
          <motion.button
            key={choice.title}
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08, duration: 0.35 }}
            whileHover={{ y: -3, scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onSelect(choice)}
            className={`glass ${style.border} ${style.glow} border rounded-xl p-4 text-left transition-shadow`}
          >
            <div className={`text-sm font-semibold mb-1 ${style.label}`}>{choice.title}</div>
            <div className="text-xs text-white/50 leading-relaxed">{choice.description}</div>
          </motion.button>
        );
      })}
    </div>
  );
}
