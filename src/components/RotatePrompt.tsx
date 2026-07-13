import { motion } from 'framer-motion';

export default function RotatePrompt() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[999] flex flex-col items-center justify-center gap-6 bg-[#0b0f17] text-center px-8"
    >
      <motion.div
        animate={{ rotate: [0, -90, -90, 0] }}
        transition={{ duration: 2.4, repeat: Infinity, times: [0, 0.5, 0.85, 1] }}
        className="text-6xl"
      >
        📱
      </motion.div>
      <h2 className="font-[var(--font-heading)] text-2xl font-semibold">Please rotate your device</h2>
      <p className="text-white/60 max-w-xs">for the best SafeReady experience</p>
    </motion.div>
  );
}
