import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import floodBg from "../assets/flood_background.png";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="relative h-full w-full overflow-hidden bg-noise" style={{ backgroundImage: `url(${floodBg})`, backgroundSize: 'cover', backgroundPosition: 'center' }}>
      {/* Dynamic rain effect */}
      <div className="absolute inset-0 opacity-40 pointer-events-none">
        {Array.from({ length: 40 }).map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-px bg-gradient-to-b from-transparent via-[#3b82f6]/70 to-transparent"
            style={{ left: `${Math.random() * 100}%`, height: `${40 + Math.random() * 60}px` }}
            initial={{ y: -120 }}
            animate={{ y: '115vh' }}
            transition={{
              duration: 1 + Math.random(),
              repeat: Infinity,
              delay: Math.random() * 2,
              ease: 'linear',
            }}
          />
        ))}
      </div>

      {/* Subtle radial light overlay */}
      <div className="absolute inset-0 pointer-events-none bg-[radial-gradient(ellipse_at_center,_rgba(59,130,246,0.15),_transparent_70%)]" />

      {/* Central hero card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.94 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="max-w-lg mx-auto mt-40 text-center"
      >
        <h1 className="font-[var(--font-heading)] text-5xl md:text-7xl font-extrabold tracking-tight text-shadow-soft mb-2">
          SafeReady
        </h1>
        <p className="text-white/85 uppercase tracking-wider text-sm md:text-base mb-8">
          Interactive Disaster Stories
        </p>
        <div className="flex flex-col gap-4">
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/disasters')}
            className="rounded-xl py-3.5 font-semibold bg-gradient-to-r from-[#3b82f6] to-[#6366f1] text-white shadow-lg hover:shadow-xl transition-all"
          >
            ▶ Start Adventure
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/how-to-play')}
            className="rounded-xl py-3.5 font-medium glass border border-white/20 text-white hover:bg-white/10 transition"
          >
            How To Play
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => navigate('/settings')}
            className="rounded-xl py-3.5 font-medium glass border border-white/20 text-white hover:bg-white/10 transition"
          >
            Settings
          </motion.button>
        </div>
      </motion.div>

      {/* Footer version */}
      <div className="absolute bottom-4 left-0 right-0 text-center text-xs text-white/25">
        v0.1.0 • SafeReady
      </div>
    </div>
  );
}
