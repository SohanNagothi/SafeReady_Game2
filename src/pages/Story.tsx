import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { getDisaster, getEpisodeData } from '../data/disasters';
import {
  computeMaxRP,
  decideEnding,
  getNode,
  getScene,
  getSceneIndex,
  resolveNodeAction,
} from '../engine/storyEngine';
import type { Choice } from '../types/story';
import { useGameStore } from '../store/gameStore';
import DialogueBox from '../components/DialogueBox';
import ChoiceButtons from '../components/ChoiceButtons';
import SceneImage from '../components/SceneImage';
import RPPopup from '../components/RPPopup';

function inferChoiceType(choice: Choice): Choice['type'] {
  if (choice.type) return choice.type;
  if (choice.destination === 'MB') return 'mb';
  if (choice.destination === 'MC') return 'mc';
  return 'medium';
}

export default function Story() {
  const { disasterId = '', episodeNumber = '1' } = useParams();
  const epNum = Number(episodeNumber);
  const navigate = useNavigate();
  const disaster = getDisaster(disasterId);
  const episode = useMemo(() => getEpisodeData(disasterId, epNum), [disasterId, epNum]);
  const maxRP = useMemo(() => (episode ? computeMaxRP(episode) : 0), [episode]);
  const completeEpisode = useGameStore((s) => s.completeEpisode);

  const [sceneId, setSceneId] = useState(episode?.scenes[0]?.id ?? '');
  const [nodeId, setNodeId] = useState('MAIN');
  const [dialogueDone, setDialogueDone] = useState(false);
  const [sessionRP, setSessionRP] = useState(0);
  const [stats, setStats] = useState({ good: 0, medium: 0, bad: 0 });
  const [rpPopup, setRpPopup] = useState<number | null>(null);
  const [sceneCompleteOverlay, setSceneCompleteOverlay] = useState<{ label: string; rp: number } | null>(null);
  const [showLoadingScene, setShowLoadingScene] = useState(true);
  const [finalStats, setFinalStats] = useState<{ good: number; medium: number; bad: number; rp: number } | null>(
    null
  );

  useEffect(() => {
    const t = setTimeout(() => setShowLoadingScene(false), 900);
    return () => clearTimeout(t);
  }, [sceneId]);

  if (!episode || !disaster) {
    return (
      <div className="h-full flex flex-col items-center justify-center gap-4">
        <p className="text-white/60">This episode isn't available yet.</p>
        <button onClick={() => navigate('/disasters')} className="text-[#3b82f6] underline">
          Back to disasters
        </button>
      </div>
    );
  }

  const ep = episode;
  const scene = getScene(ep, sceneId);
  const node = scene ? getNode(scene, nodeId) : undefined;
  const accent = disaster.accent;

  function awardRP(amount?: number) {
    if (!amount) return;
    setSessionRP((r) => r + amount);
    setRpPopup(amount);
    setTimeout(() => setRpPopup(null), 1200);
  }

  function goToNode(newSceneId: string, newNodeId: string) {
    // Determine target scene
    const targetScene = getScene(ep, newSceneId);
    // Verify the desired node exists; fallback to safe defaults
    const nodeExists = targetScene ? getNode(targetScene, newNodeId) : undefined;
    const safeNodeId = nodeExists
      ? newNodeId
      : targetScene && (targetScene as any).type === 'conclusion' && getNode(targetScene, 'INTRO')
        ? 'INTRO'
        : 'MAIN';
    setSceneId(newSceneId);
    setNodeId(safeNodeId);
    setDialogueDone(false);
  }

  function handleChoice(choice: Choice) {
    const type = inferChoiceType(choice);
    setStats((s) => {
      if (type === 'bad' || type === 'mb') return { ...s, bad: s.bad + 1 };
      if (type === 'good' || type === 'mc') return { ...s, good: s.good + 1 };
      return { ...s, medium: s.medium + 1 };
    });
    const BAD_PENALTY = -10;
    if (type === 'bad' || type === 'mb') {
      // Apply negative RP penalty and then advance as usual
      awardRP(BAD_PENALTY);
      goToNode(sceneId, choice.destination);
    } else {
      awardRP(choice.rp);
      goToNode(sceneId, choice.destination);
    }
  }

  function finishEpisode(finalRp: number, finalStatsObj: { good: number; medium: number; bad: number }) {
    completeEpisode(disasterId, epNum, finalRp, finalStatsObj);
    setFinalStats({ ...finalStatsObj, rp: finalRp });
  }

  function handleAdvance() {
    if (!scene || !node) return;
    const action = resolveNodeAction(scene, nodeId, node);

    if (action.kind === 'next-node') {
      awardRP(node.rp);
      goToNode(sceneId, action.target);
      return;
    }
    if (action.kind === 'rollback') {
      goToNode(sceneId, action.target);
      return;
    }
    if (action.kind === 'next-scene') {
      awardRP(node.rp);
      const sceneIdx = getSceneIndex(ep, sceneId);
      setSceneCompleteOverlay({ label: `Scene ${sceneIdx + 1} Complete`, rp: node.rp ?? 0 });
      setTimeout(() => {
        setSceneCompleteOverlay(null);
        const targetScene = getScene(ep, action.target);
        const startNode = 'MAIN';
        goToNode(action.target, startNode);
      }, 1400);
      return;
    }
    if (action.kind === 'conclusion-branch') {
      const ending = decideEnding(sessionRP, maxRP);
      goToNode(sceneId, ending);
      return;
    }
    if (action.kind === 'conclusion-final') {
      goToNode(sceneId, 'FINAL_MESSAGE');
      return;
    }
    if (action.kind === 'episode-complete') {
      finishEpisode(sessionRP, stats);
      return;
    }
    // 'none' fallback — try to end gracefully
    finishEpisode(sessionRP, stats);
  }

  if (finalStats) {
    const total = finalStats.good + finalStats.medium + finalStats.bad;
    const pct = total > 0 ? Math.round(((finalStats.good + finalStats.medium * 0.6) / total) * 100) : 0;
    const hasNextEpisode = epNum === 1;
    return (
      <div className="h-full w-full flex items-center justify-center bg-noise px-6">
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          className="glass rounded-3xl p-8 md:p-10 max-w-md w-full text-center"
        >
          <div className="text-5xl mb-2">🏁</div>
          <h2 className="font-[var(--font-heading)] text-2xl font-bold mb-1">Episode Complete</h2>
          <p className="text-white/50 text-sm mb-6">{episode.title}</p>

          <div className="grid grid-cols-3 gap-3 mb-6 text-sm">
            <div className="glass rounded-xl py-3">
              <div className="text-[#22C55E] font-bold text-lg">{finalStats.good}</div>
              <div className="text-white/40 text-xs">Good</div>
            </div>
            <div className="glass rounded-xl py-3">
              <div className="text-[#F59E0B] font-bold text-lg">{finalStats.medium}</div>
              <div className="text-white/40 text-xs">Medium</div>
            </div>
            <div className="glass rounded-xl py-3">
              <div className="text-[#EF4444] font-bold text-lg">{finalStats.bad}</div>
              <div className="text-white/40 text-xs">Bad</div>
            </div>
          </div>

          <div className="mb-6">
            <div className="text-3xl font-bold" style={{ color: accent }}>
              {finalStats.rp} RP
            </div>
            <div className="text-white/40 text-xs mt-1">Completion {pct}%</div>
          </div>

          <div className="flex flex-col gap-3">
            {hasNextEpisode && (
              <button
                onClick={() => navigate(`/story/${disasterId}/2`)}
                className="rounded-xl py-3 font-semibold bg-[#3b82f6] shadow-[0_0_30px_-8px_#3b82f6]"
              >
                Next Episode →
              </button>
            )}
            <button
              onClick={() => navigate(`/disasters/${disasterId}`)}
              className="glass rounded-xl py-3 font-medium"
            >
              Episode Select
            </button>
            <button onClick={() => navigate('/disasters')} className="text-white/40 text-xs mt-1">
              All Disasters
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!scene || !node) {
    return (
      <div className="h-full flex items-center justify-center text-white/50">Story data missing for this node.</div>
    );
  }

  const action = resolveNodeAction(scene, nodeId, node);
  const sceneIdx = getSceneIndex(episode, sceneId);
  const totalScenes = episode.scenes.filter((s) => s.type !== 'conclusion').length;

  return (
    <div className="relative h-full w-full overflow-hidden">
      <SceneImage src={node.image} keyId={`${sceneId}-${nodeId}`} />

      {/* top bar */}
      <div className="absolute top-0 left-0 right-0 flex items-center justify-between p-4 md:p-6 z-20">
        <button onClick={() => navigate(`/disasters/${disasterId}`)} className="glass rounded-full px-3 py-1.5 text-xs text-white/70">
          ✕ Exit
        </button>
        {scene.type !== 'conclusion' && (
          <div className="glass rounded-full px-3 py-1.5 text-xs text-white/70">
            Scene {sceneIdx + 1} / {totalScenes}
          </div>
        )}
        <div className="glass rounded-full px-3 py-1.5 text-xs font-semibold" style={{ color: accent }}>
          {sessionRP} RP
        </div>
      </div>

      <RPPopup amount={rpPopup} />

      <AnimatePresence>
        {showLoadingScene && (
          <motion.div
            initial={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0b0f17]"
          >
            <div className="text-white/40 text-xs uppercase tracking-widest mb-2">
              {scene.type === 'conclusion' ? 'Conclusion' : `Scene ${sceneIdx + 1}`}
            </div>
            <h2 className="font-[var(--font-heading)] text-2xl md:text-3xl font-bold">{node.title ?? scene.sceneTitle}</h2>
            <div className="mt-6 w-8 h-8 rounded-full border-2 border-white/20 border-t-white/70 animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {sceneCompleteOverlay && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 z-30 flex flex-col items-center justify-center bg-[#0b0f17]/85"
          >
            <div className="text-4xl mb-2">🎬</div>
            <h3 className="font-[var(--font-heading)] text-xl font-bold">{sceneCompleteOverlay.label}</h3>
            {sceneCompleteOverlay.rp > 0 && (
              <p className="text-[#22C55E] mt-1 font-semibold">+{sceneCompleteOverlay.rp} RP</p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* bottom panel */}
      <div className="absolute bottom-0 left-0 right-0 p-4 md:p-8 z-20 flex flex-col gap-3">
        <DialogueBox lines={node.dialogue} onFinished={() => setDialogueDone(true)} accent={accent} key={`${sceneId}-${nodeId}`} />

        <AnimatePresence>
          {dialogueDone && action.kind === 'choices' && (
            <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
              <ChoiceButtons choices={action.choices} onSelect={handleChoice} />
            </motion.div>
          )}
          {dialogueDone && action.kind === 'rollback' && (
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAdvance}
              className="self-center rounded-xl px-8 py-3 font-semibold bg-[#EF4444]/20 border border-[#EF4444]/40 text-[#EF4444]"
            >
              🔁 Try Again
            </motion.button>
          )}
          {dialogueDone && ['next-node', 'next-scene', 'conclusion-branch', 'conclusion-final', 'episode-complete', 'none'].includes(action.kind) && (
            <motion.button
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={handleAdvance}
              className="self-end rounded-xl px-8 py-3 font-semibold text-white"
              style={{ background: accent, boxShadow: `0 0 25px -6px ${accent}` }}
            >
              Continue →
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
