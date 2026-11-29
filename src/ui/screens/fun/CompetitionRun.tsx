import { useEffect, useMemo, useReducer, useRef, useState, type MouseEvent } from 'react';
import { now, watchAudioClock } from '../../../audio/audioEngine';
import { playExercise, type PlaybackHandle } from '../../../audio/exercisePlayer';
import { advanceSimSeq, recordFrames, registerSimExercise } from '../../../audio/pitch';
import {
  competitionExercise,
  COMPETITION_TOLERANCE_ID,
  encouragement,
  foldCents,
  percentOf,
  scoreTurn,
} from '../../../core/fun/competition';
import { competitionReducer, createCompetition, hasScores, playersOf } from '../../../core/fun/turns';
import { displayRange } from '../../../core/exercise/fit';
import { midiToName } from '../../../core/music/notes';
import { getTolerance } from '../../../core/scoring/tolerance';
import { useAppStore } from '../../../storage/store';
import { BeatIndicator } from '../../components/BeatIndicator';
import { LessonHeader } from '../../components/LessonHeader';
import { NoteGuide } from '../../components/NoteGuide';
import { PianoKeyboard } from '../../components/PianoKeyboard';
import { SequenceStrip } from '../../components/SequenceStrip';
import { useLiveAttempt } from '../../hooks/useLiveAttempt';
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
  const [state, dispatch] = useReducer(competitionReducer, names, createCompetition);
  const [handle, setHandle] = useState<PlaybackHandle | null>(null);
  const handleRef = useRef<PlaybackHandle | null>(null);
  const recordingRef = useRef<{ stop(): void } | null>(null);
  const runRef = useRef(0);

  const ex = useMemo(() => competitionExercise(tonic), [tonic]);
  const tol = getTolerance(COMPETITION_TOLERANCE_ID);
  const { phase, index } = state;
  const running = phase === 'turn';
  const name = state.names[index];
  const live = useLiveAttempt(running ? mic.source : null, handle, ex, tol);
  useWakeLock(running);

  const scored = hasScores(state);
  useEffect(() => onScoredChange(scored), [scored, onScoredChange]);

  /** Stops the sound and the recording; the take, if any, is thrown away. */
  const halt = () => {
    runRef.current++;
    recordingRef.current?.stop();
    recordingRef.current = null;
    handleRef.current?.stop();
    handleRef.current = null;
    setHandle(null);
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
    recordingRef.current = rec;
    await h.done;
    if (myRun !== runRef.current) return;
    rec.stop();
    recordingRef.current = null;
    handleRef.current = null;
    setHandle(null);
    // The run ends on a wall-clock timer. If the audio clock never got to the end, it stalled: do not score.
    if (h.endSec - now() > 0.5) {
      cancel(STOPPED_SOUND_NOTICE);
      return;
    }
    const score = scoreTurn(ex, rec.frames, tol);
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

  const header = <LessonHeader title="Competition" onBack={onBack} />;
  const singerLine = `Singer ${index + 1} of ${state.names.length}`;

  if (phase === 'handoff') {
    return (
      <main className="dev-page competition">
        {header}
        <section className="competition-card" data-testid="turn-handoff">
          <p className="competition-card__count">{singerLine}</p>
          <h2 className="competition-card__title">
            Pass to <strong>{name}</strong>
          </h2>
          <p className="competition-actions">
            <button
              type="button"
              className="btn btn--primary competition-ready"
              data-testid="turn-ready"
              onClick={() => void take()}
            >
              I&apos;m ready
            </button>
          </p>
          <p className="competition-actions">
            <button type="button" className="btn" data-testid="turn-skip" onClick={() => dispatch({ type: 'SKIP' })}>
              Skip
            </button>
          </p>
        </section>
        {state.notice ? (
          <p className="tuner-error" role="alert">
            {state.notice}
          </p>
        ) : null}
      </main>
    );
  }

  if (phase === 'silent') {
    return (
      <main className="dev-page competition">
        {header}
        <section className="competition-card" data-testid="turn-result">
          <p className="competition-card__count">
            {singerLine}: <strong>{name}</strong>
          </p>
          <h2 className="competition-card__title">We couldn&apos;t hear you. Try again?</h2>
          <p>Sing out and stay close to the microphone. You get one more go.</p>
          <p className="competition-actions">
            <button type="button" className="btn btn--primary" data-testid="turn-retry" onClick={() => void take()}>
              Try again
            </button>
          </p>
        </section>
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
      <main className="dev-page competition">
        {header}
        <section className="competition-card" data-testid="turn-result">
          <p className="competition-card__count">{singerLine}</p>
          <h2 className="competition-card__score">
            {name}: {percent}%
          </h2>
          <p className="competition-card__hits">
            {score.hits} of {score.notes} notes
          </p>
          <SequenceStrip expanded notes={ex.notes} currentIndex={null} results={score.noteHits} />
          <p className="competition-card__line">{encouragement(percent)}</p>
          <p className="competition-actions">
            <button type="button" className="btn btn--primary" data-testid="turn-next" onClick={() => dispatch({ type: 'NEXT' })}>
              {nextName === undefined ? 'See the leaderboard' : `Pass to ${nextName}`}
            </button>
          </p>
        </section>
      </main>
    );
  }

  // The singer's turn: listen, count-in, sing.
  const listening = handle === null || live.position.phase === 'call';
  // The singer may be an octave or two away: the display compares within the nearest octave, as the score does.
  const cents = listening || live.cents === null ? null : foldCents(live.cents);
  const target = live.targetMidi ?? ex.notes[0].midi;
  const keyboard = displayRange({ lowMidi: ex.notes[0].midi, highMidi: ex.notes[ex.notes.length - 1].midi });
  return (
    <main className="dev-page lesson-page competition">
      {header}
      <p className="competition-card__count">
        {singerLine}: <strong>{name}</strong>
      </p>
      <p className="lesson-status competition-status" data-testid="run-status" aria-live="polite">
        {listening ? 'Listen…' : 'Your turn: sing it back'}
      </p>
      <BeatIndicator
        beatsPerBar={ex.beatsPerBar}
        beatInBar={live.position.beatInBar}
        countInRemaining={live.position.countInRemaining}
      />
      <NoteGuide target={midiToName(target)} cents={cents} toleranceCents={tol.cents} showDot={!listening} />
      <PianoKeyboard
        lowMidi={keyboard.lowMidi}
        highMidi={keyboard.highMidi}
        targetMidi={live.targetMidi ?? (handle ? null : ex.notes[0].midi)}
        sungMidi={cents !== null && live.targetMidi !== null ? live.targetMidi + cents / 100 : null}
        matchCents={tol.cents}
      />
      <SequenceStrip
        notes={ex.notes}
        currentIndex={live.currentNoteIndex ?? (live.position.phase === 'countIn' ? 0 : null)}
      />
      <p className="lesson-controls">
        <button type="button" className="btn btn--primary" onClick={() => cancel()}>
          Stop
        </button>
      </p>
    </main>
  );
}
