import type { DisasterInfo } from '../types/story';
import floodEp1 from './flood_ep1.json';
import floodEp2 from './flood_ep2.json';
import type { EpisodeData } from '../types/story';

export const DISASTERS: DisasterInfo[] = [
  {
    id: 'flood',
    name: 'Flood',
    icon: '🌊',
    accent: '#3b82f6',
    locked: false,
    episodes: [
      { number: 1, title: 'The Rising Water' },
      { number: 2, title: 'What We Carry Back' },
    ],
  },
  {
    id: 'earthquake',
    name: 'Earthquake',
    icon: '🌍',
    accent: '#f97316',
    locked: true,
    episodes: [
      { number: 1, title: 'Coming Soon' },
      { number: 2, title: 'Coming Soon' },
    ],
  },
  {
    id: 'landslide',
    name: 'Landslide',
    icon: '⛰️',
    accent: '#92400e',
    locked: true,
    episodes: [
      { number: 1, title: 'Coming Soon' },
      { number: 2, title: 'Coming Soon' },
    ],
  },
  {
    id: 'cyclone',
    name: 'Cyclone',
    icon: '🌀',
    accent: '#a855f7',
    locked: true,
    episodes: [
      { number: 1, title: 'Coming Soon' },
      { number: 2, title: 'Coming Soon' },
    ],
  },
];

const EPISODE_REGISTRY: Record<string, EpisodeData> = {
  'flood-1': floodEp1 as unknown as EpisodeData,
  'flood-2': floodEp2 as unknown as EpisodeData,
};

export function getEpisodeData(disasterId: string, episodeNumber: number): EpisodeData | null {
  return EPISODE_REGISTRY[`${disasterId}-${episodeNumber}`] ?? null;
}

export function getDisaster(id: string): DisasterInfo | undefined {
  return DISASTERS.find((d) => d.id === id);
}
