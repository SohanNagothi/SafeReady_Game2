import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

interface Props {
  src?: string;
  keyId: string;
}

export default function SceneImage({ src, keyId }: Props) {
  const [loaded, setLoaded] = useState(false);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#0b0f17]">
      <AnimatePresence mode="wait">
        {src && (
          <motion.div
            key={keyId}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.16 }}
            exit={{ opacity: 0 }}
            transition={{ opacity: { duration: 0.6 }, scale: { duration: 9, ease: 'linear' } }}
            className="absolute inset-0"
          >
            <img
              src={src}
              alt=""
              onLoad={() => setLoaded(true)}
              className="w-full h-full object-cover"
              style={{ opacity: loaded ? 1 : 0, transition: 'opacity 0.4s' }}
            />
          </motion.div>
        )}
      </AnimatePresence>
      {!loaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-10 h-10 rounded-full border-2 border-white/20 border-t-white/70 animate-spin" />
        </div>
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-[#0b0f17] via-[#0b0f17]/10 to-transparent" />
    </div>
  );
}
