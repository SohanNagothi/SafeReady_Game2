import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface GameStore {
  unlockedEpisodes: Record<string, number[]>; // disasterId -> [1,2,...]
  completedEpisodes: Record<string, number[]>;
  highestRP: Record<string, number>; // "disaster-episode" -> rp
  stats: Record<string, { good: number; medium: number; bad: number }>;
  totalRP: number;
  muted: boolean;

  isEpisodeUnlocked: (disasterId: string, ep: number) => boolean;
  isDisasterUnlocked: (disasterId: string) => boolean;
  completeEpisode: (
    disasterId: string,
    ep: number,
    rp: number,
    stats: { good: number; medium: number; bad: number }
  ) => void;
  toggleMuted: () => void;
  resetProgress: () => void;
}

const DISASTER_ORDER = ['flood', 'earthquake', 'landslide', 'cyclone'];

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      unlockedEpisodes: { flood: [1] },
      completedEpisodes: {},
      highestRP: {},
      stats: {},
      totalRP: 0,
      muted: false,

      isEpisodeUnlocked: (disasterId, ep) => {
        const list = get().unlockedEpisodes[disasterId] ?? [];
        return list.includes(ep);
      },

      isDisasterUnlocked: (disasterId) => {
        if (disasterId === 'flood') return true;
        const list = get().unlockedEpisodes[disasterId] ?? [];
        return list.length > 0;
      },

      completeEpisode: (disasterId, ep, rp, stats) => {
        set((state) => {
          const key = `${disasterId}-${ep}`;
          const prevBest = state.highestRP[key] ?? 0;
          const newBest = Math.max(prevBest, rp);
          const rpDelta = newBest - prevBest;

          const completed = { ...state.completedEpisodes };
          const list = new Set(completed[disasterId] ?? []);
          list.add(ep);
          completed[disasterId] = Array.from(list).sort();

          const unlocked = { ...state.unlockedEpisodes };
          const disasterEpisodes = new Set(unlocked[disasterId] ?? []);
          if (ep === 1) {
            disasterEpisodes.add(2);
            unlocked[disasterId] = Array.from(disasterEpisodes).sort();
          } else if (ep === 2) {
            // unlock next disaster's episode 1
            const idx = DISASTER_ORDER.indexOf(disasterId);
            const next = DISASTER_ORDER[idx + 1];
            if (next) {
              const nextList = new Set(unlocked[next] ?? []);
              nextList.add(1);
              unlocked[next] = Array.from(nextList).sort();
            }
          }

          return {
            highestRP: { ...state.highestRP, [key]: newBest },
            completedEpisodes: completed,
            unlockedEpisodes: unlocked,
            stats: { ...state.stats, [key]: stats },
            totalRP: state.totalRP + rpDelta,
          };
        });
      },

      toggleMuted: () => set((state) => ({ muted: !state.muted })),

      resetProgress: () =>
        set({
          unlockedEpisodes: { flood: [1] },
          completedEpisodes: {},
          highestRP: {},
          stats: {},
          totalRP: 0,
        }),
    }),
    { name: 'saferead-progress' }
  )
);
