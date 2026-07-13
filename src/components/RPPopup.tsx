import { AnimatePresence, motion } from 'framer-motion';

export default function RPPopup({ amount }: { amount: number | null }) {
  return (
    <AnimatePresence>
      {amount !== null && amount > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 0, scale: 0.7 }}
          animate={{ opacity: 1, y: -60, scale: 1 }}
          exit={{ opacity: 0, y: -90 }}
          transition={{ duration: 1.1, ease: 'easeOut' }}
          className="fixed top-24 left-1/2 -translate-x-1/2 z-50 pointer-events-none"
        >
          <div className="glass border border-[#22C55E]/40 rounded-full px-5 py-2 text-[#22C55E] font-bold text-lg shadow-[0_0_25px_-5px_#22C55E]">
            +{amount} RP ✨
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
