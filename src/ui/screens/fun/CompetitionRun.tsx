import { useEffect, useMemo, useReducer, useRef, useState, type MouseEvent } from 'react';
import { now, unlockAudio, watchAudioClock } from '../../../audio/audioEngine';
import { playCallClip, playExercise, type ClipHandle, type PlaybackHandle } from '../../../audio/exercisePlayer';
import { advanceSimSeq, recordFrames, registerSimExercise } from '../../../audio/pitch';
import type { PitchFrame } from '../../../audio/pitch/PitchSource';
import {
  competitionExercise,
  COMPETITION_TOLERANCE_ID,
  encouragement,
  foldCents,
  foldFrameForDisplay,
  foldToTarget,
  octaveLabel,
  OCTAVES,
  octaveTonic,
  percentOf,
  previewExercise,
  scoreTurn,
  type Octave,
} from '../../../core/fun/competition';
import { competitionReducer, createCompetition, hasScores, playersOf } from '../../../core/fun/turns';
import { displayRange } from '../../../core/exercise/fit';
import { midiToName } from '../../../core/music/notes';
import { getTolerance } from '../../../core/scoring/tolerance';
import { useAppStore } from '../../../storage/store';
import { BeatIndicator } from '../../components/BeatIndicator';
import { LessonHeader } from '../../components/LessonHeader';
import { ActionBar, Button, Card, ChoiceGroup } from '../../components/kit';
import { NoteGuide } from '../../components/NoteGuide';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { GraphLegend, PitchGraph, ResultsGraph } from '../../components/PitchGraph';
import { SequenceStrip } from '../../components/SequenceStrip';
import { useLiveAttempt } from '../../hooks/useLiveAttempt';
import { usePianoKeyPx } from '../../hooks/usePianoKeyPx';
import { useWakeLock } from '../../hooks/useWakeLock';
import { CompetitionResults } from './CompetitionResults';
import type { CompetitionMic } from './useCompetitionMic';

const PAUSED_NOTICE = 'The turn was paused. Tap “I’m ready” to start it again.';
const STOPPED_SOUND_NOTICE = 'The sound stopped. Check your headphones and microphone, then tap “I’m ready”.';
const MIC_LOST_NOTICE = 'The microphone disconnected. Reconnect it, then tap “I’m ready”.';

export function CompetitionRun({
  names,
  tonic,
  mic,
  prepare,
  leaving,
  onBack,
  onScoredChange,
  onNewCompetition,
}: {
  names: string[];
  tonic: number;
  mic: CompetitionMic;
  /** Checks sound and opens the microphone; returns a message when that fails. */
  prepare: () => Promise<string | null>;
  /** The leave question is showing: a running turn is cancelled. */
  leaving: boolean;
  onBack: (e: MouseEvent) => void;
  onScoredChange: (scored: boolean) => void;
  onNewCompetition: () => void;
}) {
  const latencyMs = useAppStore((s) => s.settings.latencyOffsetMs);
  const keyPx = usePianoKeyPx();
  const [state, dispatch] = useReducer(competitionReducer, names, createCompetition);
  const [handle, setHandle] = useState<PlaybackHandle | null>(null);
  // For the graphs only, in memory only: the running take (filled live) and the last scored one, folded for display.
  const [liveFrames, setLiveFrames] = useState<PitchFrame[] | null>(null);
  const [takeFrames, setTakeFrames] = useState<PitchFrame[] | null>(null);
  const handleRef = useRef<PlaybackHandle | null>(null);
  const recordingRef = useRef<{ stop(): void } | null>(null);
  const runRef = useRef(0);
  const previewRef = useRef<ClipHandle | null>(null);
  /** The tonic of the last octave preview, until something stops it. */
  const [previewed, setPreviewed] = useState<number | null>(null);

  // The current singer's own octave (S13). Scoring folds octaves as before, against this exercise.
  const turnTonic = octaveTonic(tonic, state.octaves[state.index]);
  const ex = useMemo(() => competitionExercise(turnTonic), [turnTonic]);
  const tol = getTolerance(COMPETITION_TOLERANCE_ID);
  // The graph's axis comes from the turn's notes alone: the stored range is not the guest singer's.
  const graphRange = useMemo(
    () => ({ lowMidi: ex.notes[0].midi, highMidi: ex.notes[ex.notes.length - 1].midi }),
    [ex],
  );
  const { phase, index } = state;
  const running = phase === 'turn';
  const name = state.names[index];
  const live = useLiveAttempt(running ? mic.source : null, handle, ex, tol);
  useWakeLock(running);

  const scored = hasScores(state);
  useEffect(() => onScoredChange(scored), [scored, onScoredChange]);

  const stopPreview = () => {
    // Stopping silences the shared piano, so a preview's handle is dropped here and never stopped during a turn.
    previewRef.current?.stop();
    previewRef.current = null;
    setPreviewed(null);
  };
  /** Picks the octave and plays do–re–mi in it, from the start. No microphone is involved. */
  const chooseOctave = (octave: Octave) => {
    stopPreview();
    dispatch({ type: 'SET_OCTAVE', octave });
    // Inside the tap, in case the phone has paused the sound since Start.
    void unlockAudio().catch(() => undefined);
    const previewTonic = octaveTonic(tonic, octave);
    previewRef.current = playCallClip(previewExercise(previewTonic));
    setPreviewed(previewTonic);
  };

  /** Stops the sound and the recording; the take, if any, is thrown away. */
  const halt = () => {
    runRef.current++;
    stopPreview();
    recordingRef.current?.stop();
    recordingRef.current = null;
    handleRef.current?.stop();
    handleRef.current = null;
    setHandle(null);
    setLiveFrames(null);
  };
  const cancel = (notice?: string) => {
    halt();
    dispatch({ type: 'CANCEL', notice });
  };
  const cancelRef = useRef(cancel);
  cancelRef.current = cancel;
  const haltRef = useRef(halt);
  haltRef.current = halt;
  useEffect(() => () => haltRef.current(), []);

  const { setOnLost, drop } = mic;
  useEffect(() => {
    setOnLost(() => cancelRef.current(MIC_LOST_NOTICE));
    return () => setOnLost(null);
  }, [setOnLost]);

  // The microphone is not needed once everyone has sung.
  useEffect(() => {
    if (phase === 'leaderboard') drop();
  }, [phase, drop]);

  useEffect(() => {
    if (leaving) cancelRef.current();
  }, [leaving]);

  // Interrupted audio (E13): the app went to the background, or the audio clock stopped.
  useEffect(() => {
    if (!running) return;
    const onVisibility = () => {
      if (document.visibilityState === 'hidden') cancelRef.current(PAUSED_NOTICE);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [running]);
  const sounding = handle !== null;
  useEffect(() => {
    if (!sounding) return;
    return watchAudioClock(() => cancelRef.current(STOPPED_SOUND_NOTICE));
  }, [sounding]);

  /** One take: the piano plays do–re–mi, a count-in follows, and the singer sings with the piano silent. */
  const take = async () => {
    const myRun = ++runRef.current;
    stopPreview();
    dispatch({ type: 'READY' });
    const problem = await prepare();
    if (myRun !== runRef.current) return;
    const source = mic.current();
    if (problem || !source) {
      cancel(problem ?? MIC_LOST_NOTICE);
      return;
    }
    const h = playExercise(ex, { playMelody: false, metronome: true, playStartNote: false, playCall: true });
    handleRef.current = h;
    setHandle(h);
    registerSimExercise(ex, h.startSec, false, true);
    // Frames heard while the piano plays are the piano (S06): they are dropped, never scored.
    const rec = recordFrames(source, h.startSec, h.endSec, latencyMs / 1000, undefined, h.callEndSec ?? undefined);
    // A second recording for the live graph, so the frames that are scored stay raw.
    const shown = recordFrames(
      source,
      h.startSec,
      h.endSec,
      latencyMs / 1000,
      // Nothing before beat 0: in the count-in the singer is not due to sing yet.
      (f) => foldFrameForDisplay(f.tSec < 0 ? { ...f, midi: null } : f, ex),
      h.callEndSec ?? undefined,
    );
    const stopRecording = () => {
      rec.stop();
      shown.stop();
    };
    recordingRef.current = { stop: stopRecording };
    setLiveFrames(shown.frames);
    await h.done;
    if (myRun !== runRef.current) return;
    stopRecording();
    recordingRef.current = null;
    handleRef.current = null;
    setHandle(null);
    // The run ends on a wall-clock timer. If the audio clock never got to the end, it stalled: do not score.
    if (h.endSec - now() > 0.5) {
      cancel(STOPPED_SOUND_NOTICE);
      return;
    }
    const score = scoreTurn(ex, rec.frames, tol);
    setLiveFrames(null);
    // Exactly the frames that were scored: the whole take moved by one number of octaves.
    setTakeFrames(foldToTarget(rec.frames, ex));
    advanceSimSeq();
    dispatch({ type: 'SCORED', score });
  };

  if (phase === 'leaderboard') {
    return (
      <CompetitionResults
        players={playersOf(state)}
        notes={ex.notes.length}
        onPlayAgain={() => dispatch({ type: 'PLAY_AGAIN' })}
        onNewCompetition={onNewCompetition}
        onBack={onBack}
      />
    );
  }

  const header = <LessonHeader title="Competition" onBack={onBack} parent="/" />;
  const singerLine = `Singer ${index + 1} of ${state.names.length}`;

  if (phase === 'handoff') {
    return (
      <main className="screen competition has-action-bar">
        {header}
        <Card className="competition-card" data-testid="turn-handoff">
          <p className="competition-card__count">{singerLine}</p>
          <h2 className="competition-card__title">
            Pass to <strong>{name}</strong>
          </h2>
          <ChoiceGroup
            label="Octave"
            className="competition-octave"
            value={state.octaves[index]}
            options={OCTAVES.map((o) => ({ value: o, label: octaveLabel(tonic, o), testId: `octave-${o}` }))}
            onSelect={chooseOctave}
            data-previewed={previewed ?? undefined}
          />
        </Card>
        {state.notice ? (
          <p className="tuner-error" role="alert">
            {state.notice}
          </p>
        ) : null}
        <ActionBar>
          <Button variant="primary" size="lg" icon="mic" data-testid="turn-ready" onClick={() => void take()}>
            I&apos;m ready
          </Button>
          <Button
            data-testid="turn-skip"
            onClick={() => {
              stopPreview();
              dispatch({ type: 'SKIP' });
            }}
          >
            Skip
          </Button>
        </ActionBar>
      </main>
    );
  }

  if (phase === 'silent') {
    return (
      <main className="screen competition has-action-bar">
        {header}
        <Card className="competition-card" data-testid="turn-result">
          <p className="competition-card__count">
            {singerLine}: <strong>{name}</strong>
          </p>
          <h2 className="competition-card__title">We couldn&apos;t hear you. Try again?</h2>
          <p>Sing out and stay close to the microphone. You get one more go.</p>
        </Card>
        <ActionBar>
          <Button variant="primary" size="lg" data-testid="turn-retry" onClick={() => void take()}>
            Try again
          </Button>
        </ActionBar>
      </main>
    );
  }

  if (phase === 'result') {
    const outcome = state.outcomes[state.outcomes.length - 1];
    if (!outcome || outcome.kind !== 'scored') return null;
    const { score } = outcome;
    const percent = percentOf(score.accuracy);
    const nextName = state.names[index + 1];
    return (
      <main className="screen competition has-action-bar">
        {header}
        <Card className="competition-card" data-testid="turn-result">
          <p className="competition-card__count">{singerLine}</p>
          <h2 className="competition-card__score">
            {name}: {percent}%
          </h2>
          <p className="competition-card__hits">
            {score.hits} of {score.notes} notes
          </p>
          <SequenceStrip expanded notes={ex.notes} currentIndex={null} results={score.noteHits} />
          {takeFrames ? (
            <>
              <GraphLegend />
              <ResultsGraph exercise={ex} range={graphRange} frames={takeFrames} spaceLabels />
            </>
          ) : null}
          <p className="competition-card__line">{encouragement(percent)}</p>
        </Card>
        <ActionBar>
          <Button variant="primary" size="lg" data-testid="turn-next"
            onClick={() => {
              setTakeFrames(null);
              dispatch({ type: 'NEXT' });
            }}
          >
            {nextName === undefined ? 'See the leaderboard' : `Pass to ${nextName}`}
          </Button>
        </ActionBar>
      </main>
    );
  }

  // The singer's turn: listen, count-in, sing.
  const listening = handle === null || live.position.phase === 'call';
  // The singer may be an octave or two away: the display compares within the nearest octave, as the score does.
  const cents = listening || live.cents === null ? null : foldCents(live.cents);
  const target = live.targetMidi ?? ex.notes[0].midi;
  // One folded value for the piano and the "Sung:" line, matching the guide.
  const sung = cents !== null && live.targetMidi !== null ? live.targetMidi + cents / 100 : null;
  const keyboard = displayRange(graphRange);
  // During Listen the graph stands still, so all three notes stay in view; from the count-in it is timed to the sing-back.
  const graphStartSec = !listening && handle && now() >= (handle.callEndSec ?? 0) ? handle.startSec : null;
  return (
    <main className="screen lesson-page competition has-action-bar">
      {header}
      <p className="competition-card__count">
        {singerLine}: <strong>{name}</strong>
      </p>
      <div className="lesson-toolbar">
        <p className="lesson-status competition-status" data-testid="run-status" aria-live="polite">
          {listening ? 'Listen…' : 'Your turn: sing it back'}
        </p>
        <BeatIndicator
          beatsPerBar={ex.beatsPerBar}
          beatInBar={live.position.beatInBar}
          countInRemaining={live.position.countInRemaining}
        />
      </div>
      <NoteGuide target={midiToName(target)} cents={cents} toleranceCents={tol.cents} showDot={!listening} />
      <PianoKeyboard
        keyPx={keyPx}
        lowMidi={keyboard.lowMidi}
        highMidi={keyboard.highMidi}
        targetMidi={live.targetMidi ?? (handle ? null : ex.notes[0].midi)}
        sungMidi={sung}
        matchCents={tol.cents}
      />
      <p className="lesson-notes" data-testid="note-labels">
        Target: {live.targetMidi === null ? '—' : midiToName(live.targetMidi)} · Sung:{' '}
        {sung === null ? '—' : midiToName(sung)}
      </p>
      <SequenceStrip
        notes={ex.notes}
        currentIndex={live.currentNoteIndex ?? (live.position.phase === 'countIn' ? 0 : null)}
      />
      <PitchGraph
        exercise={ex}
        range={graphRange}
        startSec={graphStartSec}
        frames={liveFrames}
        showSung={!listening && live.position.phase !== 'countIn'}
        spaceLabels
      />
      <div className="lesson-legend">
        <GraphLegend />
      </div>
      <ActionBar className="lesson-controls">
        <Button variant="primary" size="lg" icon="stop" onClick={() => cancel()}>
          Stop
        </Button>
      </ActionBar>
    </main>
  );
}
