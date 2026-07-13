import type { EpisodeData, Scene, StoryNode, Choice } from '../types/story';

export interface EngineStats {
  good: number;
  medium: number;
  bad: number;
  rp: number;
}

/** Sum of every "good"-path rp value in the episode = max achievable score */
export function computeMaxRP(episode: EpisodeData): number {
  let max = 0;
  for (const scene of episode.scenes) {
    if (scene.type === 'conclusion') continue;
    const main = scene.nodes['MAIN'];
    const goodChoice = main?.choices?.find((c) => c.type === 'good');
    if (goodChoice?.rp) max += goodChoice.rp;
  }
  return max;
}

export function decideEnding(rp: number, maxRP: number): 'GOOD_ENDING' | 'MEDIUM_ENDING' | 'BAD_ENDING' {
  if (maxRP === 0) return 'MEDIUM_ENDING';
  const ratio = rp / maxRP;
  if (ratio >= 0.75) return 'GOOD_ENDING';
  if (ratio >= 0.4) return 'MEDIUM_ENDING';
  return 'BAD_ENDING';
}

export function getScene(episode: EpisodeData, sceneId: string): Scene | undefined {
  return episode.scenes.find((s) => s.id === sceneId);
}

export function getNode(scene: Scene, nodeId: string): StoryNode | undefined {
  return scene.nodes[nodeId];
}

/** What kind of action ends this node's dialogue? */
export type NodeAction =
  | { kind: 'choices'; choices: Choice[] }
  | { kind: 'rollback'; target: string }
  | { kind: 'next-node'; target: string }
  | { kind: 'next-scene'; target: string }
  | { kind: 'episode-complete' }
  | { kind: 'conclusion-branch' } // score based INTRO -> ending
  | { kind: 'conclusion-final' } // ending -> FINAL_MESSAGE
  | { kind: 'none' };

export function resolveNodeAction(scene: Scene, nodeId: string, node: StoryNode): NodeAction {
  if (node.choices && node.choices.length > 0) return { kind: 'choices', choices: node.choices };
  if (node.rollbackTo) return { kind: 'rollback', target: node.rollbackTo };
  if ((node as unknown as { episodeComplete?: boolean }).episodeComplete) return { kind: 'episode-complete' };
  if (node.next) return { kind: 'next-node', target: node.next };
  if (node.nextScene) return { kind: 'next-scene', target: node.nextScene };

  // Score-based conclusion special casing
  if (scene.type === 'conclusion' && scene.conclusionType === 'score_based') {
    if (nodeId === 'INTRO') return { kind: 'conclusion-branch' };
    if (nodeId === 'BAD_ENDING' || nodeId === 'MEDIUM_ENDING' || nodeId === 'GOOD_ENDING') {
      return { kind: 'conclusion-final' };
    }
  }
  return { kind: 'none' };
}

export function getSceneIndex(episode: EpisodeData, sceneId: string): number {
  return episode.scenes.findIndex((s) => s.id === sceneId);
}

export function isFirstNarrativeScene(episode: EpisodeData, sceneId: string): boolean {
  return getSceneIndex(episode, sceneId) === 0;
}
