import { useNavigate } from 'react-router-dom';
import { useGameStore } from '../store/gameStore';

export default function Settings() {
  const navigate = useNavigate();
  const muted = useGameStore((s) => s.muted);
  const toggleMuted = useGameStore((s) => s.toggleMuted);
  const resetProgress = useGameStore((s) => s.resetProgress);
  const totalRP = useGameStore((s) => s.totalRP);

  return (
    <div className="h-full w-full flex flex-col items-center justify-center px-6 bg-noise">
      <button onClick={() => navigate('/')} className="absolute top-6 left-6 text-white/50 hover:text-white text-sm">
        ← Back
      </button>
      <h2 className="font-[var(--font-heading)] text-3xl font-bold mb-8">Settings</h2>

      <div className="glass rounded-2xl p-6 max-w-sm w-full flex flex-col gap-5">
        <div className="flex items-center justify-between">
          <span className="text-sm text-white/70">Mute Sound</span>
          <button
            onClick={toggleMuted}
            className={`w-12 h-6 rounded-full transition-colors relative ${muted ? 'bg-white/20' : 'bg-[#3b82f6]'}`}
          >
            <span
              className="absolute top-0.5 w-5 h-5 rounded-full bg-white transition-all"
              style={{ left: muted ? 2 : 26 }}
            />
          </button>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-white/70">Total Rescue Points</span>
          <span className="font-semibold text-[#3b82f6]">{totalRP} RP</span>
        </div>
        <button
          onClick={() => {
            if (confirm('Reset all progress? This cannot be undone.')) resetProgress();
          }}
          className="rounded-xl py-2.5 text-sm font-medium bg-[#EF4444]/15 border border-[#EF4444]/40 text-[#EF4444]"
        >
          Reset Progress
        </button>
      </div>
    </div>
  );
}
