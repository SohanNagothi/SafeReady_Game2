import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { DialogueLine } from '../types/story';

interface Props {
  lines: DialogueLine[];
  onFinished: () => void;
  accent: string;
}

const TYPE_SPEED = 16; // ms per character

export default function DialogueBox({ lines, onFinished, accent }: Props) {
  const [index, setIndex] = useState(0);
  const [display, setDisplay] = useState('');
  const [typing, setTyping] = useState(true);
  const timerRef = useRef<number | null>(null);

  const line = lines[index];

  useEffect(() => {
    setDisplay('');
    setTyping(true);
    let i = 0;
    const text = line?.text ?? '';
    function tick() {
      i++;
      setDisplay(text.slice(0, i));
      if (i < text.length) {
        timerRef.current = window.setTimeout(tick, TYPE_SPEED);
      } else {
        setTyping(false);
      }
    }
    timerRef.current = window.setTimeout(tick, TYPE_SPEED);
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [index, lines]);

  function handleTap() {
    if (typing) {
      // reveal full line instantly
      if (timerRef.current) window.clearTimeout(timerRef.current);
      setDisplay(line?.text ?? '');
      setTyping(false);
      return;
    }
    if (index < lines.length - 1) {
      setIndex((i) => i + 1);
    } else {
      onFinished();
    }
  }

  if (!line) return null;

  const isSpeech = line.type === 'speech';
  const isThought = line.type === 'thought';
  const isConsequence = line.type === 'consequence';
  const isPrompt = line.type === 'prompt';

  return (
    <div
      className="glass rounded-2xl px-6 py-5 md:px-8 md:py-6 cursor-pointer select-none shadow-2xl"
      onClick={handleTap}
      role="button"
      tabIndex={0}
    >
      <AnimatePresence mode="wait">
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          {isSpeech && line.character && (
            <div
              className="text-sm font-semibold mb-1.5 tracking-wide uppercase"
              style={{ color: accent }}
            >
              {line.character}
            </div>
          )}
          <p
            className={[
              'text-base md:text-lg leading-relaxed',
              isThought ? 'italic text-white/70' : '',
              isConsequence ? 'text-[#F59E0B]' : '',
              isPrompt ? 'font-semibold text-white' : 'text-white/90',
              !isSpeech && !isThought && !isConsequence && !isPrompt ? 'text-white/75' : '',
            ].join(' ')}
          >
            {display}
            {typing && <span className="inline-block w-[2px] h-4 ml-0.5 bg-white/70 animate-pulse align-middle" />}
          </p>
        </motion.div>
      </AnimatePresence>
      <div className="flex justify-end mt-2">
        <span className="text-xs text-white/30">{typing ? 'tap to reveal' : index < lines.length - 1 ? 'tap to continue' : 'tap to continue'}</span>
      </div>
    </div>
  );
}
