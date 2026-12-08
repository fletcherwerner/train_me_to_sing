import { Navigate, useLocation, useParams } from 'react-router-dom';
import { useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { useAppStore } from '../../storage/store';
import { ensureAudioRunning, now, watchAudioClock } from '../../audio/audioEngine';
import {
  isMicMissing,
  MIC_LOST_MSG,
  MIC_MISSING_MSG,
  SOUND_PAUSED_MSG,
  SOUND_STOPPED_MSG,
} from '../audioMessages';
import { playCallClip, playExercise, playPreviewNote, type ClipHandle, type PlaybackHandle } from '../../audio/exercisePlayer';
import {
  createPitchSource,
  recordFrames,
  registerSimExercise,
  clearSimExercise,
  isSimulated,
  wantsRandomKey,
  advanceSimSeq,
} from '../../audio/pitch';
import type { PitchSource } from '../../audio/pitch/PitchSource';
import { decodeTake, startTakeRecording, synthTake, type TakeRecording } from '../../audio/takeRecorder';
import { getLesson } from '../../content/registry';
import type { Lesson as LessonData } from '../../content/types';
import { displayRange, fit, pickTonic, tonicCount } from '../../core/exercise/fit';
import type { ResolvedExercise } from '../../core/exercise/types';
import { phraseFor, slicePhrase } from '../../core/exercise/phrases';
import { qualifiesForEcho } from '../../core/scoring/bestTake';
import { createSession, LEVELS, reduce, type Level } from '../../core/session/sessionMachine';
import { nextRetryHelp, rollsNewKey } from '../../core/session/retryKey';
import { scoopCountsAsMiss, usesMastery } from '../../content/mastery';
import { proofTonics } from '../../core/progress/mastery';
import { LEARN_PASSES_TO_UNLOCK, learnPassesOf } from '../../storage/level';
import { MatchRun } from './MatchRun';
import { LessonHeader } from '../components/LessonHeader';
import { WeekRingFill } from '../components/WeekRingFill';
import { ActionBar, Button, ButtonLink, Card, Icon, IconButton, SegmentedControl, Select } from '../components/kit';
import { usePianoKeyPx } from '../hooks/usePianoKeyPx';
import { AccuracyResultLine, BestAccuracyLine, storedBestAccuracy } from '../components/BestAccuracy';
import { midiToName } from '../../core/music/notes';
import { applyGate, bleedGate, measureBleed } from '../../core/scoring/bleed';
import { evaluateAttempt } from '../../core/scoring/evaluate';
import { getTolerance } from '../../core/scoring/tolerance';
import { pickTip } from '../../core/scoring/tips';
import { buildRunRecord, melodyNoteRecords } from '../../core/insights/record';
import type { RunRecord } from '../../core/insights/types';
import { todayString } from '../../storage/today';
import { RunFocus } from '../components/RunFocus';
import { flushPracticeTime, usePracticeTime } from '../hooks/usePracticeTime';
import type { AttemptResult } from '../../core/scoring/types';
import { PianoKeyboard } from '../components/PianoKeyboard';
import { NoteGuide } from '../components/NoteGuide';
import { useGuideRescue } from '../hooks/useGuideRescue';
import { SequenceStrip } from '../components/SequenceStrip';
import { NowSinging } from '../components/NowSinging';
import { GraphLegend, PitchGraph, ResultsGraph } from '../components/PitchGraph';
import type { PitchFrame } from '../../audio/pitch/PitchSource';
import { BeatIndicator } from '../components/BeatIndicator';
import { useLiveAttempt } from '../hooks/useLiveAttempt';
import { useWakeLock } from '../hooks/useWakeLock';
import { describeReason } from '../describeReason';
import { describeTolerance } from '../describeTolerance';
import { BackToLessonsLink, NextLessonLink, useNextLesson } from '../components/ResultsNav';
import './Lesson.css';

export interface LessonProps {
  /** Called when a You do attempt ends. Progress is already saved. */
  onAttemptComplete?: (result: AttemptResult) => void;
}

const INSTRUCTIONS: Record<'iDo' | 'weDo' | 'youDo', string> = {
  iDo: 'Listen and watch.',
  weDo: 'Sing along with the piano.',
  youDo: 'Your turn: follow the lit key.',
};

const STEP_SEGMENTS: { id: 'iDo' | 'weDo' | 'youDo'; label: string }[] = [
  { id: 'iDo', label: 'I do' },
  { id: 'weDo', label: 'We do' },
  { id: 'youDo', label: 'You do' },
];

export function Lesson({ onAttemptComplete }: LessonProps) {
  const { lessonId } = useParams();
  const lesson = lessonId ? getLesson(lessonId) : undefined;
  const range = useAppStore((s) => s.range);
  const { search } = useLocation();
  // No range yet: back to Home, which offers the range test or loading a profile.
  if (!range) return <Navigate to={{ pathname: '/', search }} replace />;
  if (!lesson) {
    return (
      <main className="screen lesson-page">
        <LessonHeader title="Lesson not found" />
        <p>We couldn&apos;t find that lesson. Go back to Lessons and pick another.</p>
      </main>
    );
  }
  if (lesson.kind === 'match') {
    return <MatchRun key={lesson.id} lesson={lesson} range={range} onAttemptComplete={onAttemptComplete} />;
  }
  return <LessonRun key={lesson.id} lesson={lesson} range={range} onAttemptComplete={onAttemptComplete} />;
}

const LEVEL_NAMES: Record<Level, string> = { learn: 'Learn', practise: 'Practise', prove: 'Prove' };
const LEVEL_HELP: Record<Level, string> = {
  learn: 'Full help: the live graph, the piano and the note guide.',
  practise: 'Less help: the piano shows the targets, but not your voice. The graph comes after.',
  prove: 'No live help. Sing it from memory; your score comes after.',
};
/** The info text of a Practise retry, which has the guide on (S12). */
const RETRY_HELP = 'Guide on for this try: your voice and the note guide show on every note.';
/** The help in two or three words, for the chip row. */
const HELP_CHIP: Record<Level, string> = { learn: 'Full help', practise: 'Less help', prove: 'No help' };

/** An echo take: the student's own voice, and the exercise (key) it was sung against. */
interface EchoTake {
  ex: ResolvedExercise;
  buffer: AudioBuffer;
  from: 'weDo' | 'youDo';
}

export function LessonRun({
  lesson,
  range,
  onAttemptComplete,
  forceLevel,
  embedded,
}: {
  lesson: LessonData;
  range: { lowMidi: number; highMidi: number };
  onAttemptComplete?: (result: AttemptResult) => void;
  /** Start at this level instead of the one the student has reached (reviews start at Prove). */
  forceLevel?: Level;
  /** Shown inside Today's practice: the practice bar owns "what next", so no Next lesson / Back to lessons. */
  embedded?: boolean;
}) {
  const { search } = useLocation();
  const keyPx = usePianoKeyPx();
  const latencyMs = useAppStore((s) => s.settings.latencyOffsetMs);
  const calibrated = useAppStore((s) => s.settings.calibratedAt !== undefined);
  const recordAttempt = useAppStore((s) => s.recordAttempt);
  const nextLesson = useNextLesson(lesson.id, range);
  // Stage 1 lessons with levels are guided: the whole pattern is played before each solo, and the solo is earned.
  const guided = lesson.levels && lesson.stage === 1;
  const [session, dispatch] = useReducer(reduce, undefined, () =>
    createSession(lesson.levels, forceLevel ?? useAppStore.getState().progress[lesson.id]?.level ?? 'learn', { guided }),
  );
  const level = session.level;
  const randomKey = wantsRandomKey();
  const mastery = usesMastery(lesson);
  const singleKey = tonicCount(lesson.exercise, range) <= 1;
  // Keys the student has already passed in. The next proof is in a different one when the range allows.
  const usedKeys = () => proofTonics(useAppStore.getState().progress[lesson.id]);
  /**
   * The key for the next attempt, or null for the centred key. Practise and Prove sing in a new key each attempt
   * (not in ?sim= runs, which stay centred for stable tests, unless &key=random). Any mastery lesson avoids the
   * keys it was already passed in, in ?sim= runs too, so a second proof can be in a new key.
   */
  const chooseTonic = (lvl: Level, justUsed?: number): number | null => {
    const avoid = [...usedKeys(), ...(justUsed !== undefined ? [justUsed] : [])];
    const varies = lesson.levels ? lvl !== 'learn' : false;
    if (varies && randomKey) return pickTonic(lesson.exercise, range, Math.random, avoid);
    if (mastery && usedKeys().length > 0 && (varies || !lesson.levels)) {
      return pickTonic(lesson.exercise, range, randomKey ? Math.random : () => 0, avoid);
    }
    return null;
  };
  const [tonic, setTonic] = useState<number | null>(() => chooseTonic(session.level));
  const keyed = tonic !== null;
  /** The stored best accuracy from before the last saved attempt, for "New best! (was …)". */
  const [prevBest, setPrevBest] = useState<number | undefined>(undefined);
  const [echo, setEcho] = useState<EchoTake | null>(null);
  const echoRef = useRef<EchoTake | null>(null);
  const [echoing, setEchoing] = useState(false);
  const [echoResult, setEchoResult] = useState<AttemptResult | null>(null);
  const echoPendingRef = useRef(false);
  const runEchoRef = useRef<() => void>(() => undefined);
  const recordingRef = useRef<TakeRecording | null>(null);
  // The exercise the last You do ran against, so Results still match after the key changes.
  const [resultEx, setResultEx] = useState<ResolvedExercise | null>(null);
  const [handle, setHandle] = useState<PlaybackHandle | null>(null);
  const [source, setSource] = useState<PitchSource | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [starting, setStarting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  /** The last run did not complete because sound stopped; the run button then reads "Try again". */
  const [soundFailed, setSoundFailed] = useState(false);
  const [micLost, setMicLost] = useState(false);
  /** "Hear it again" is playing the call. Not a run. */
  const [hearing, setHearing] = useState(false);
  const hearRef = useRef<{ clip: ClipHandle; timer: number } | null>(null);
  const offLostRef = useRef<(() => void) | null>(null);
  const handleRef = useRef<PlaybackHandle | null>(null);
  const sourceRef = useRef<PitchSource | null>(null);
  const runRef = useRef(0);
  /** Piano level at the microphone, measured in the last I do play of this visit. null = not measured. */
  const [bleedRms, setBleedRms] = useState<number | null>(null);

  const tol = getTolerance(lesson.toleranceId);
  const fitted = useMemo(
    () => fit(lesson.exercise, range, keyed && tonic !== null ? { tonicMidi: tonic } : undefined),
    [lesson, range, keyed, tonic],
  );
  const exercise = fitted.ok ? fitted.exercise : null;
  const { step, activity } = session;
  const running = activity === 'running';
  usePracticeTime(running);
  /** Wall-clock start of the run in progress, for the logged duration only. */
  const runStartedAtRef = useRef(0);
  /** The log entry of the last finished You do run, for the "Focus next" section. */
  const [runRecord, setRunRecord] = useState<RunRecord | null>(null);
  const graded =step === 'weDo' || step === 'youDo';
  const phrases = lesson.exercise.phrases;
  // null = whole song. Only I do and We do use a phrase; You do and Results use the whole song.
  const [phraseIdx, setPhraseIdx] = useState<number | null>(null);
  // Frames of the run in progress (filled live) and of the last We do and You do attempts. In memory only, never saved.
  const [liveFrames, setLiveFrames] = useState<PitchFrame[] | null>(null);
  const [weDoFrames, setWeDoFrames] = useState<PitchFrame[] | null>(null);
  /** The info button beside the level chip. */
  const [levelInfo, setLevelInfo] = useState(false);
  const [youDoFrames, setYouDoFrames] = useState<PitchFrame[] | null>(null);
  const [resultPhrase, setResultPhrase] = useState<number | null>(null);
  const activePhraseIdx = step === 'iDo' || step === 'weDo' ? phraseIdx : null;
  const playEx = useMemo(
    () =>
      echoing && echo && step === 'weDo'
        ? echo.ex
        : exercise && phrases && activePhraseIdx !== null
          ? slicePhrase(exercise, phrases[activePhraseIdx])
          : exercise,
    [exercise, activePhraseIdx, phrases, echoing, echo, step],
  );
  const live = useLiveAttempt(
    graded ? source : null,
    handle,
    playEx,
    tol,
    step === 'weDo' ? bleedGate(bleedRms) : null,
  );

  // Practise rescue: the guide fades in after a moment off the note (You do only).
  const rescueActive =
    running && step === 'youDo' && session.levels !== undefined && level === 'practise' && live.position.phase !== 'call';
  const rescue = useGuideRescue(
    rescueActive,
    live.currentNoteIndex,
    live.cents,
    tol.cents,
    live.currentNoteIndex !== null && playEx ? (playEx.notes[live.currentNoteIndex]?.durationSec ?? null) : null,
  );
  const rescueRef = useRef(rescue);
  rescueRef.current = rescue;
  const [guideHelped, setGuideHelped] = useState(0);
  /** The attempt after a failed Practise You do shows the full guide. In memory only. */
  const [retryHelp, setRetryHelp] = useState(false);
  /** The last scored You do was a retry with the guide on for every note. */
  const [guideOnForTry, setGuideOnForTry] = useState(false);

  useWakeLock(running);

  // Returning from the background can leave the AudioContext suspended: abandon the run.
  const stopRef = useRef<() => void>(() => undefined);
  useEffect(() => {
    if (!running) return;
    const onVisibility = () => {
      if (document.visibilityState !== 'hidden') return;
      stopRef.current();
      setNotice('Paused — tap to restart');
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, [running]);

  // If the audio clock stops mid-run, abandon the run: nothing is scored or saved.
  useEffect(() => {
    if (!running) return;
    return watchAudioClock(() => {
      stopRef.current();
      setSoundFailed(true);
      setNotice(SOUND_STOPPED_MSG);
    });
  }, [running]);

  useEffect(
    () => () => {
      offLostRef.current?.();
      runRef.current++;
      handleRef.current?.stop();
      if (hearRef.current) {
        window.clearTimeout(hearRef.current.timer);
        hearRef.current.clip.stop();
      }
      sourceRef.current?.stop();
      recordingRef.current?.discard(); // takes live in memory only and are dropped on leaving the lesson
      clearSimExercise();
    },
    [],
  );

  // "Echo yourself" from the results screen: go to We do, then start the echo run once it is showing.
  useEffect(() => {
    if (echoPendingRef.current && session.step === 'weDo' && session.activity === 'idle') {
      echoPendingRef.current = false;
      runEchoRef.current();
    }
  }, [session.step, session.activity]);

  if (!fitted.ok) {
    return (
      <main className="screen lesson-page">
        {embedded ? null : <LessonHeader title={lesson.title} />}
        <p data-testid="fit-info">
          This lesson needs {fitted.neededSemitones} semitones, but your range is {fitted.haveSemitones}. Redo your
          range test, or pick another lesson.
        </p>
      </main>
    );
  }
  const fullEx = fitted.exercise;
  const ex = playEx ?? fullEx;

  /** Creates and starts a new microphone source. Throws on failure (mic-denied, mic-missing, ...). */
  const connectSource = async () => {
    const src = createPitchSource();
    await src.start();
    offLostRef.current?.();
    sourceRef.current?.stop();
    sourceRef.current = src;
    offLostRef.current =
      src.onLost?.(() => {
        // The microphone went away by itself: abandon any run (no attempt is saved) and offer to reconnect.
        stopRef.current();
        setMicLost(true);
        setSoundFailed(false);
        setNotice(MIC_LOST_MSG);
      }) ?? null;
    setSource(src);
  };

  const startError = (err: unknown) =>
    isMicMissing(err)
      ? MIC_MISSING_MSG
      : err instanceof Error && err.message === 'mic-denied'
        ? 'Microphone access denied. Allow microphone access in your browser settings, reload, and press Start again.'
        : 'We could not start the microphone. Check your settings and press Start again.';

  const begin = async () => {
    setError(null);
    setStarting(true);
    try {
      if (!(await ensureAudioRunning())) {
        setError(SOUND_PAUSED_MSG);
        return;
      }
      await connectSource();
      dispatch({ type: 'BEGIN' });
    } catch (err) {
      setError(startError(err));
    } finally {
      setStarting(false);
    }
  };

  const reconnect = async () => {
    setStarting(true);
    try {
      if (!(await ensureAudioRunning())) {
        setSoundFailed(true);
        setNotice(SOUND_PAUSED_MSG);
        return;
      }
      await connectSource();
      setMicLost(false);
      setNotice(null);
    } catch (err) {
      setNotice(startError(err));
    } finally {
      setStarting(false);
    }
  };

  /** Picks the key for the next Practise or Prove attempt, never the one just used when another fits. */
  const rollTonic = (avoid: number, lvl: Level = level) => {
    setTonic(chooseTonic(lvl, avoid));
  };

  const run = async (mode: 'normal' | 'echo' = 'normal') => {
    if (step !== 'iDo' && step !== 'weDo' && step !== 'youDo') return;
    if (running) return;
    const isEcho = mode === 'echo' && echo !== null && step === 'weDo';
    if (mode === 'echo' && !isEcho) return;
    const myRun = ++runRef.current;
    const thisStep = step;
    const runEx = isEcho && echo ? echo.ex : (playEx ?? fullEx);
    const echoBuffer = isEcho && echo ? echo.buffer : undefined;
    const priorWeDo = session.weDoResult;
    const runLevel = level;
    const runRetry = retryHelp && step === 'youDo' && level === 'practise';
    setNotice(null);
    setSoundFailed(false);
    setEchoing(isEcho);
    if (isEcho) setEchoResult(null);
    if (thisStep === 'youDo') {
      rescueRef.current.reset();
      setYouDoFrames(null);
      setResultEx(runEx);
    }
    if (thisStep === 'weDo' && !isEcho) setWeDoFrames(null);
    setResultPhrase(activePhraseIdx);
    runStartedAtRef.current = Date.now();
    dispatch({ type: 'RUN' });
    const audioOk = await ensureAudioRunning();
    if (myRun !== runRef.current) return;
    if (!audioOk) {
      dispatch({ type: 'STOP' });
      setSoundFailed(true);
      setNotice(SOUND_PAUSED_MSG);
      return;
    }
    // Stage 1 solos hear the whole pattern first; other lessons hear the start note only.
    const withCall = thisStep === 'youDo' && guided;
    const h = playExercise(runEx, {
      playMelody: thisStep !== 'youDo' && !isEcho,
      metronome: true,
      playStartNote: thisStep === 'youDo' && !guided,
      playCall: withCall,
      melodyBuffer: echoBuffer,
    });
    handleRef.current = h;
    setHandle(h);
    let rec: ReturnType<typeof recordFrames> | null = null;
    // Echo yourself: also record the voice of a We do or You do run (not of the echo run itself).
    const wantsTake = lesson.echo && !isEcho && thisStep !== 'iDo';
    recordingRef.current?.discard();
    recordingRef.current = null;
    const stream = sourceRef.current?.getStream?.() ?? null;
    if (wantsTake && stream && !isSimulated()) recordingRef.current = startTakeRecording(stream);
    const takeRec = recordingRef.current;
    if (sourceRef.current) {
      registerSimExercise(runEx, h.startSec, thisStep !== 'youDo', thisStep !== 'iDo');
      // We do: gate frames as they arrive so the live red line does not follow the piano.
      const gate = thisStep === 'weDo' ? bleedGate(bleedRms) : null;
      rec = recordFrames(
        sourceRef.current,
        h.startSec,
        h.endSec,
        latencyMs / 1000,
        gate === null ? undefined : (f) => applyGate([f], runEx.notes, gate)[0],
        // The call is the piano: any frames heard during it are bleed, not the student.
        h.callEndSec ?? undefined,
      );
      setLiveFrames(rec.frames);
    }
    await h.done;
    rec?.stop();
    const helpedNotes = thisStep === 'youDo' && runLevel === 'practise' && !runRetry ? rescueRef.current.helped() : 0;
    if (myRun !== runRef.current) return;
    handleRef.current = null;
    setHandle(null);
    setLiveFrames(null);
    // The run ends on a wall-clock timer. If the audio clock never got to the end, it stalled: do not score.
    if (h.endSec - now() > 0.5) {
      dispatch({ type: 'STOP' });
      setSoundFailed(true);
      setNotice(SOUND_STOPPED_MSG);
      return;
    }
    if (thisStep === 'iDo' && rec) setBleedRms(measureBleed(rec.frames, runEx.notes));
    const frames = rec
      ? thisStep === 'weDo'
        ? applyGate(rec.frames, runEx.notes, bleedGate(bleedRms))
        : rec.frames
      : null;
    if (thisStep === 'youDo') setYouDoFrames(frames);
    if (thisStep === 'weDo' && !isEcho) setWeDoFrames(frames);
    const result = thisStep !== 'iDo' && frames ? evaluateAttempt(runEx, frames, tol, lesson.passScore, {
            scoopIsMiss: thisStep === 'youDo' && scoopCountsAsMiss(lesson, runLevel),
          })
        : undefined;
    if (isEcho) {
      // The echo run is scored and shown like We do, but never saved and it leaves the We do result alone.
      setEchoResult(result ?? null);
      dispatch({ type: 'RUN_ENDED', result: priorWeDo ?? undefined });
      return;
    }
    dispatch({ type: 'RUN_ENDED', result });
    if (wantsTake) void keepTake(takeRec, result, runEx, h.startSec, thisStep as 'weDo' | 'youDo');
    if (thisStep === 'youDo' && !result) setNotice('We could not hear the microphone for that run. Press Try again.');
    if (thisStep === 'youDo' && result) {
      dispatch({ type: 'SHOW_RESULTS' });
      setPrevBest(storedBestAccuracy(lesson.id));
      const logged = buildRunRecord({
        lessonId: lesson.id,
        kind: 'melody',
        date: todayString(),
        endedAt: new Date().toISOString(),
        durationSec: (Date.now() - runStartedAtRef.current) / 1000,
        level: lesson.levels ? runLevel : undefined,
        inPractice: embedded === true,
        tonicMidi: runEx.tonicMidi,
        range,
        result,
        notes: melodyNoteRecords(result),
        guideHelped: runRetry ? result.notes.length : helpedNotes > 0 ? helpedNotes : undefined,
      });
      setRunRecord(logged);
      setGuideHelped(runRetry ? result.notes.length : helpedNotes);
      setGuideOnForTry(runRetry);
      advanceSimSeq(); // tests only: the next scored take gets the next ?simSeq= singer
      setRetryHelp(nextRetryHelp(retryHelp, { level: runLevel, passed: result.passed }));
      recordAttempt(
        lesson.id,
        result,
        lesson.levels ? runLevel : undefined,
        { mastery, tonicMidi: runEx.tonicMidi, singleKey, stage: lesson.stage },
        logged,
      );
      flushPracticeTime();
      onAttemptComplete?.(result);
      // The next attempt gets a new key only after a pass. A miss retries in the same key.
      if (rollsNewKey({ levels: !!lesson.levels, level: runLevel, mastery, passed: result.passed })) {
        rollTonic(runEx.tonicMidi, runLevel);
      }
    }
  };

  /** Keeps this run's voice for "Echo yourself" if the run was clean. Hides the button on any failure. */
  const keepTake = async (
    takeRec: TakeRecording | null,
    result: AttemptResult | undefined,
    runEx: ResolvedExercise,
    startSec: number,
    from: 'weDo' | 'youDo',
  ) => {
    const recorded = takeRec ? await takeRec.stop() : null;
    if (recordingRef.current === takeRec) recordingRef.current = null;
    if (!result || !qualifiesForEcho(result)) return;
    // A You do take (no piano underneath) replaces anything; a We do take only fills an empty slot or an older We do take.
    if (from === 'weDo' && echoRef.current?.from === 'youDo') return;
    let buffer: AudioBuffer | null = null;
    if (isSimulated()) buffer = synthTake(runEx);
    else if (recorded) {
      // Trimmed to the notes' window, so the buffer's time 0 is the exercise start.
      buffer = await decodeTake(recorded, startSec, startSec + runEx.totalSec);
    }
    if (!buffer) return;
    echoRef.current = { ex: runEx, buffer, from };
    setEcho(echoRef.current);
  };
  runEchoRef.current = () => void run('echo');

  const stop = () => {
    runRef.current++;
    handleRef.current?.stop();
    handleRef.current = null;
    recordingRef.current?.discard();
    recordingRef.current = null;
    setHandle(null);
    setLiveFrames(null);
    setEchoing(false);
    dispatch({ type: 'STOP' });
  };
  stopRef.current = stop;

  /** "Hear it again": the piano plays the whole pattern once. It starts no run and is never an attempt. */
  const hearAgain = async () => {
    if (running || hearing) return;
    setNotice(null);
    if (!(await ensureAudioRunning())) {
      setSoundFailed(true);
      setNotice(SOUND_PAUSED_MSG);
      return;
    }
    const clip = playCallClip(fullEx);
    const timer = window.setTimeout(
      () => {
        hearRef.current = null;
        setHearing(false);
      },
      Math.max(0, (clip.endSec - now()) * 1000) + 100,
    );
    hearRef.current = { clip, timer };
    setHearing(true);
  };

  const advance = () => {
    dispatch({ type: 'ADVANCE' });
    setRetryHelp(false);
    setEchoResult(null);
    rollTonic(fullEx.tonicMidi, LEVELS[Math.min(LEVELS.length - 1, LEVELS.indexOf(level) + 1)]);
  };
  const stepDown = () => {
    dispatch({ type: 'STEP_DOWN' });
    setRetryHelp(false);
    setEchoResult(null);
    rollTonic(fullEx.tonicMidi, LEVELS[Math.max(0, LEVELS.indexOf(level) - 1)]);
  };
  const requestEchoFromResults = () => {
    echoPendingRef.current = true;
    dispatch({ type: 'BACK_TO', step: 'weDo' });
  };
  // Help shown while singing: only You do at Practise and Prove is reduced; I do and We do are always the full help.
  const retryGuide = retryHelp && step === 'youDo' && level === 'practise';
  const helpLevel: Level = session.levels && step === 'youDo' && !retryGuide ? level : 'learn';
  const startNote = fullEx.notes[0]?.midi ?? null;

  const disp = displayRange(range);
  const hasStrip = step === 'weDo' || step === 'youDo';
  const shownResult = step === 'weDo' ? session.weDoResult : step === 'youDo' ? session.youDoResult : null;
  const resultMatches = shownResult !== null && resultPhrase === activePhraseIdx;
  const strip = shownResult && resultMatches ? shownResult.notes.map((n) => n.hit) : undefined;
  const hasLyrics = ex.notes.some((n) => n.lyric);
  // Inside Today's practice the practice screen owns the header.
  const header = embedded ? null : <LessonHeader title={lesson.title} />;

  if (step === 'intro') {
    return (
      <main className="screen lesson-page has-action-bar">
        {header}
        <Card className="lesson-intro">
          <p className="lesson-intro__goal" data-testid="lesson-goal">
            {lesson.goal}
          </p>
          <p className="muted" data-testid="lesson-tolerance">
            {describeTolerance(tol)}
          </p>
          <BestAccuracyLine lessonId={lesson.id} />
          <p className="lesson-intro__tip">
            <Icon name="info" size={18} />
            <span>Put on headphones so the piano does not get picked up by the microphone.</span>
          </p>
          {mastery && singleKey ? (
            <p data-testid="single-key-note">Only one key fits your range, so passing on two days in one key is enough.</p>
          ) : null}
          {lesson.stage === 2 && !calibrated && lesson.order === 1 ? (
            <p data-testid="calibrate-hint">
              Tip: timing is graded fairly only if the app knows your device&apos;s delay.{' '}
              <ButtonLink variant="ghost" to={{ pathname: '/settings/calibrate', search }} className="lesson-intro__link">
                Calibrate timing
              </ButtonLink>{' '}
              first.
            </p>
          ) : null}
        </Card>
        {error ? (
          <p className="tuner-error" role="alert">
            {error}
          </p>
        ) : null}
        <ActionBar>
          <Button variant="primary" size="lg" icon="play" onClick={begin} disabled={starting} data-testid="start-lesson">
            {error === SOUND_PAUSED_MSG ? 'Try again' : 'Start'}
          </Button>
        </ActionBar>
      </main>
    );
  }

  if (step === 'results') {
    const r = session.youDoResult;
    if (!r) return null;
    const hits = r.notes.filter((n) => n.hit).length;
    const misses = r.notes.filter((n) => !n.hit);
    const rex = resultEx ?? ex;
    const nextLevel: Level | null = session.levels && level !== 'prove' ? (level === 'learn' ? 'practise' : 'prove') : null;
    // Guided Learn: Practise needs two Learn passes; until then a pass is counted, not rewarded with a new level.
    const learnPasses = learnPassesOf(useAppStore.getState().progress[lesson.id]);
    const countingLearnPass = guided && level === 'learn' && r.passed && learnPasses < LEARN_PASSES_TO_UNLOCK;
    const levelPassed = r.passed && nextLevel !== null && !countingLearnPass;
    const finalPass = r.passed && nextLevel === null;
    const comeBackTomorrow =
      mastery && finalPass && !useAppStore.getState().progress[lesson.id]?.passed;
    // The primary is the most likely next step. Inside Today's practice the practice bar owns it.
    const nextPrimary = !embedded && finalPass && nextLesson !== null;
    const backPrimary = !embedded && finalPass && nextLesson === null;
    const tryPrimary = !r.passed || countingLearnPass;
    // The pass mark in notes: this lesson passes when enough notes are hit.
    const needed = Math.ceil(lesson.passScore * r.notes.length - 1e-9);
    const focus = runRecord ? <RunFocus run={runRecord} links={!embedded} fallbackTip={pickTip(r)} /> : null;
    // A song has dozens of chips: the one thing to work on comes before them, not far below (UR-14).
    const longSong = r.notes.length > 12;
    return (
      <main className="screen lesson-page has-action-bar" data-testid="results">
        {header}
        <Card className={`verdict ${r.passed ? 'verdict--pass' : 'verdict--notyet'}`} aria-label="Result">
          {session.levels ? (
            <p className="verdict__level" data-testid="level-label">
              Level: {LEVEL_NAMES[level]}
            </p>
          ) : null}
          <h2 className="lesson-verdict" data-testid="results-verdict">
            <span className="verdict__icon" aria-hidden="true">
              <Icon name={r.passed ? 'check' : 'info'} size={28} />
            </span>
            {r.passed ? (levelPassed ? 'Level passed' : 'Passed') : 'Not yet'}
          </h2>
          <p className="lesson-score" data-testid="results-score">
            {hits} of {r.notes.length} notes hit. You need {needed} of {r.notes.length} to pass.
          </p>
          {r.accuracy !== undefined ? (
            <AccuracyResultLine accuracy={r.accuracy} prevBest={prevBest} passed={r.passed} />
          ) : null}
          {session.levels && r.passed ? (
            <p data-testid="results-level">
              {countingLearnPass
                ? `Passed at Learn: ${learnPasses} of ${LEARN_PASSES_TO_UNLOCK}. One more pass unlocks Practise.`
                : nextLevel
                  ? `${LEVEL_NAMES[nextLevel]} is unlocked.`
                  : 'You passed this lesson without any live help.'}
            </p>
          ) : null}
          {mastery && r.passed && (!session.levels || level === 'prove') ? (
            <p data-testid="results-mastery">
              {useAppStore.getState().progress[lesson.id]?.passed
                ? 'Mastered: passed on two days in two keys.'
                : singleKey
                  ? 'Passed once — come back tomorrow. Only one key fits your range, so one key is enough.'
                  : 'Passed once — come back tomorrow in a new key.'}
            </p>
          ) : null}
          {comeBackTomorrow ? (
            <p data-testid="results-come-back">Come back tomorrow to finish this one.</p>
          ) : null}
          {session.levels && level === 'practise' && guideHelped > 0 ? (
            <p className="lesson-guide-helped" data-testid="guide-helped">
              {guideOnForTry
                ? 'The guide helped on every note this time.'
                : `The guide helped on ${guideHelped} of ${r.notes.length} notes.`}
            </p>
          ) : null}
          {r.passed && runRecord ? <WeekRingFill date={runRecord.date} /> : null}
          {r.passed ? <span className="burst" aria-hidden="true" data-testid="celebration" /> : null}
        </Card>
        {longSong ? focus : null}
        <SequenceStrip
          expanded
          notes={rex.notes}
          currentIndex={null}
          results={r.notes.map((n) => n.hit)}
          accuracies={r.notes.map((n) => n.accuracy)}
          reasons={r.notes.map((n) => (n.hit ? undefined : describeReason(n)))}
          testId="missed-notes"
          onChipPress={(i) => playPreviewNote(rex.notes[i].midi)}
        />
        {phrases && misses.length > 0 ? (
          <ul className="lesson-misses lesson-misses--lines" data-testid="missed-by-phrase">
            {phrases
              .map((p) => ({ label: p.label, count: misses.filter((m) => phraseFor([p], m.index)).length }))
              .filter((g) => g.count > 0)
              .map((g) => (
                <li key={g.label}>
                  {g.label}: {g.count} missed
                </li>
              ))}
          </ul>
        ) : null}
        {longSong ? null : focus}
        {youDoFrames ? (
          <>
            <GraphLegend />
            <ResultsGraph exercise={rex} range={range} frames={youDoFrames} />
          </>
        ) : null}
        <ActionBar className="lesson-actions action-bar--stack" data-testid="results-actions">
          {levelPassed && nextLevel ? (
            <Button variant={embedded ? 'secondary' : 'primary'} data-testid="advance-level" onClick={() => advance()}>
              Go to {LEVEL_NAMES[nextLevel]}
            </Button>
          ) : null}
          {nextPrimary && nextLesson ? <NextLessonLink lesson={nextLesson} /> : null}
          {backPrimary ? <BackToLessonsLink primary /> : null}
          <Button
            variant={tryPrimary && !embedded ? 'primary' : 'secondary'}
            onClick={() => dispatch({ type: 'BACK_TO', step: 'youDo' })}
          >
            {!r.passed && rollsNewKey({ levels: !!lesson.levels, level, mastery, passed: true })
              ? 'Try again (same key)'
              : 'Try again'}
          </Button>
          <Button onClick={() => dispatch({ type: 'BACK_TO', step: 'iDo' })}>Hear it again</Button>
          {session.levels && level !== 'learn' ? (
            <Button data-testid="step-down" onClick={() => stepDown()}>
              {level === 'prove' ? 'Practise with help' : 'Learn with help'}
            </Button>
          ) : null}
          {echo ? (
            <Button data-testid="echo-button" onClick={requestEchoFromResults}>
              Echo yourself
            </Button>
          ) : null}
          {embedded || backPrimary ? null : <BackToLessonsLink />}
        </ActionBar>
      </main>
    );
  }

  const weDoLine =
    step === 'weDo' && session.weDoResult && resultMatches
      ?`Practice run: ${session.weDoResult.notes.filter((n) => n.hit).length} of ${session.weDoResult.notes.length} notes.`
      : null;
  const ranOnce =
    step === 'iDo' ? session.iDoPlays > 0 : step === 'weDo' ? session.weDoResult !== null : session.youDoResult !== null;

  // The primary is the most likely next step: once a listen or sing-along is done, that is "Next", not a repeat.
  // Guided lessons earn the solo: after We do, "Next: You do" is the primary only once every note was hit.
  const weDoAllHit = session.weDoResult !== null && session.weDoResult.notes.every((n) => n.hit);
  const gateOpen = !guided || step !== 'weDo' || weDoAllHit;
  const forwardPrimary = !soundFailed && !micLost && (step === 'iDo' || step === 'weDo') && ranOnce && gateOpen;
  const showGate = guided && step === 'weDo' && !running && session.weDoResult !== null && !weDoAllHit && resultMatches;
  // "Listen…" while the piano plays the pattern (a run or "Hear it again"), then "Your turn".
  const showStatus = guided && step === 'youDo' && (running || hearing);
  const listening = hearing || (running && (handle === null || live.position.phase === 'call'));
  const nextIsPrimary = forwardPrimary;
  const runIsPrimary = !forwardPrimary;
  // One short line that follows the phase (UR-07). Longer explanation is behind the info button.
  const soloInstruction = () => {
    const fromMemory = session.levels && level === 'prove';
    if (!fromMemory && !guided) return INSTRUCTIONS.youDo;
    if (running || hearing) {
      if (guided && listening) return 'Listen first.';
      return fromMemory ? 'Sing it from memory.' : 'Now sing it back.';
    }
    return fromMemory ? 'Your turn: sing it from memory.' : 'Your turn: listen, then sing it back.';
  };
  const best = <BestAccuracyLine lessonId={lesson.id} />;

  return (
    <main className="screen lesson-page has-action-bar">
      {header}
      <SegmentedControl segments={STEP_SEGMENTS} current={step as 'iDo' | 'weDo' | 'youDo'} label="Lesson steps" />
      {/* One line leads: what to do right now. */}
      <p className="lesson-instruction" data-testid="instruction">
        {step === 'youDo' ? soloInstruction() : INSTRUCTIONS[step]}
      </p>
      {retryGuide ? (
        <p className="lesson-retry-help" data-testid="retry-help">
          Guide on for this try.
        </p>
      ) : null}
      {session.levels ? (
        <div className="lesson-chips">
          <span className="chip" data-testid="level-label">
            Level: {LEVEL_NAMES[level]}
          </span>
          {/* A retry already says "Guide on for this try" under the instruction. */}
          {retryGuide ? null : (
            <span className="chip" data-testid="level-help">
              {HELP_CHIP[helpLevel === 'learn' && step !== 'youDo' ? 'learn' : level]}
            </span>
          )}
          <span className="chip" data-testid="start-note">
            Starting on {startNote === null ? '—' : midiToName(startNote)}
          </span>
          <IconButton
            icon="info"
            label="About this level"
            aria-expanded={levelInfo}
            aria-controls="level-info"
            onClick={() => setLevelInfo((v) => !v)}
            data-testid="level-info-button"
          />
        </div>
      ) : null}
      {session.levels && levelInfo ? (
        <p className="lesson-level-info" id="level-info" data-testid="level-info">
          {retryGuide ? RETRY_HELP : LEVEL_HELP[level]}
          {step === 'youDo' && guided ? ' The piano is silent while you sing.' : ''}
        </p>
      ) : null}
      {step === 'weDo' && bleedGate(bleedRms) > 0.02 ? (
        <p className="tuner-error" role="alert" data-testid="bleed-notice">
          The microphone can hear the piano. Use headphones, or sing louder than the piano.
        </p>
      ) : null}
      {/* One row: "Listen…" or "Your turn", the beat, and the phrase picker. Stacked they would not fit the window. */}
      <div className="lesson-toolbar">
        {showStatus ? (
          <p className="lesson-status" data-testid="run-status" aria-live="polite">
            {listening ? 'Listen…' : 'Your turn'}
          </p>
        ) : null}
        <BeatIndicator
          beatsPerBar={ex.beatsPerBar}
          beatInBar={live.position.beatInBar}
          countInRemaining={live.position.countInRemaining}
        />
        {phrases && (step === 'iDo' || step === 'weDo') ? (
          <Select
            label="Practise"
            className="lesson-phrase"
            data-testid="phrase-select"
            value={phraseIdx === null ? '' : String(phraseIdx)}
            disabled={running}
            onChange={(e) => setPhraseIdx(e.target.value === '' ? null : Number(e.target.value))}
          >
            <option value="">Whole song</option>
            {phrases.map((p, i) => (
              <option key={p.label} value={String(i)}>
                {p.label}
              </option>
            ))}
          </Select>
        ) : null}
      </div>
      {hasLyrics ? <NowSinging notes={ex.notes} currentIndex={running ? live.currentNoteIndex : null} /> : null}
      {helpLevel === 'learn' || (helpLevel === 'practise' && rescue.visible) ? (
        <NoteGuide
          target={
            live.targetMidi !== null ? midiToName(live.targetMidi) : startNote !== null ? midiToName(startNote) : '—'
          }
          cents={live.cents}
          toleranceCents={tol.cents}
          // Idle (before the count-in) it is the compact target strip, so the screen still fits the window.
          showDot={step !== 'iDo' && running && live.position.phase !== 'call'}
          fadeIn={helpLevel === 'practise'}
        />
      ) : null}
      <PianoKeyboard
        keyPx={keyPx}
        lowMidi={disp.lowMidi}
        highMidi={disp.highMidi}
        // Prove shows only the starting note, and only before the count-in. Practise shows targets, never the sung key.
        targetMidi={
          helpLevel === 'prove'
            ? running
              ? null
              : startNote
            : helpLevel === 'practise'
              ? (live.targetMidi ?? (running ? null : startNote))
              : live.targetMidi
        }
        sungMidi={helpLevel === 'learn' ? live.sungMidi : null}
        matchCents={tol.cents}
        rangeMarkers={{ lowMidi: range.lowMidi, highMidi: range.highMidi }}
      />
      {helpLevel !== 'prove' ? (
        <p className="lesson-notes" data-testid="note-labels">
          Target: {live.targetMidi === null ? '—' : midiToName(live.targetMidi)}
          {graded && helpLevel === 'learn' ? <> · Sung: {live.sungMidi === null ? '—' : midiToName(live.sungMidi)}</> : null}
        </p>
      ) : null}
      {helpLevel !== 'prove' ? (
        <SequenceStrip
          notes={ex.notes}
          currentIndex={live.currentNoteIndex}
          results={hasStrip && !running ? strip : undefined}
        />
      ) : null}
      {/* The best-accuracy line shares the graph's legend row, so it costs no height during a run. */}
      {helpLevel !== 'prove' ? (
        weDoLine && weDoFrames && !running ? (
          // After a We do run, the finished run's graph replaces the live one: the graph is never shown twice (R1).
          <>
            <div className="lesson-legend">
              <GraphLegend />
              {best}
            </div>
            <ResultsGraph exercise={ex} range={range} frames={weDoFrames} />
          </>
        ) : (
          <>
            <PitchGraph
              exercise={ex}
              range={range}
              startSec={handle?.startSec ?? null}
              frames={liveFrames}
              showSung={step !== 'iDo' && helpLevel === 'learn'}
            />
            <div className="lesson-legend">
              <GraphLegend showYou={step !== 'iDo' && helpLevel === 'learn'} />
              {best}
            </div>
          </>
        )
      ) : (
        best
      )}
      {notice ? (
        <p className="tuner-error" role="alert">
          {notice}
        </p>
      ) : null}
      {weDoLine ? (
        <p data-testid="practice-line">{weDoLine}</p>
      ) : null}
      {showGate ? (
        <p data-testid="wedo-gate">Hit every note while singing along, then try it solo.</p>
      ) : null}
      {step === 'weDo' && echoResult ? (
        <p data-testid="echo-line">
          Echo run: {echoResult.notes.filter((n) => n.hit).length} of {echoResult.notes.length} notes.
        </p>
      ) : null}
      <ActionBar className="lesson-controls">
        {running ? (
          <Button variant="primary" size="lg" icon="stop" onClick={stop}>
            Stop
          </Button>
        ) : (
          <>
            {micLost ? (
              <Button variant="primary" size="lg" onClick={reconnect} disabled={starting} data-testid="reconnect-mic">
                Reconnect microphone
              </Button>
            ) : (
              <Button
                variant={runIsPrimary ? 'primary' : 'secondary'}
                size={runIsPrimary ? 'lg' : 'md'}
                icon={step === 'iDo' ? 'play' : step === 'weDo' ? 'mic' : ranOnce ? 'replay' : 'mic'}
                onClick={() => void run()}
                data-testid="run-button"
                disabled={hearing}
              >
                {soundFailed
                  ? 'Try again'
                  : step === 'iDo'
                    ? ranOnce
                      ? 'Play again'
                      : 'Play'
                    : step === 'weDo'
                      ? ranOnce
                        ? 'Sing along again'
                        : 'Sing along'
                      : ranOnce
                        ? 'Try again'
                        : 'Start'}
              </Button>
            )}
            {step === 'iDo' ? (
              <Button
                variant={nextIsPrimary ? 'primary' : 'secondary'}
                size={nextIsPrimary ? 'lg' : 'md'}
                onClick={() => dispatch({ type: 'NEXT' })}
                disabled={session.iDoPlays < 1}
              >
                Next: We do
              </Button>
            ) : null}
            {step === 'weDo' ? (
              <>
                <Button
                  variant={nextIsPrimary ? 'primary' : 'secondary'}
                  size={nextIsPrimary ? 'lg' : 'md'}
                  onClick={() => dispatch({ type: 'NEXT' })}
                >
                  Next: You do
                </Button>
                <Button onClick={() => dispatch({ type: 'BACK_TO', step: 'iDo' })}>Back to I do</Button>
                {echo ? (
                  <Button data-testid="echo-button" onClick={() => void run('echo')}>
                    Echo yourself
                  </Button>
                ) : null}
              </>
            ) : null}
            {step === 'youDo' ? (
              <>
                {guided ? (
                  <Button data-testid="hear-again" icon="replay" onClick={() => void hearAgain()} disabled={hearing}>
                    Hear it again
                  </Button>
                ) : null}
                <Button onClick={() => dispatch({ type: 'SHOW_RESULTS' })} disabled={!session.youDoResult}>
                  See results
                </Button>
                <Button onClick={() => dispatch({ type: 'BACK_TO', step: 'weDo' })}>Back</Button>
                {session.levels && level !== 'learn' ? (
                  <Button data-testid="step-down" onClick={() => stepDown()}>
                    {level === 'prove' ? 'Practise with help' : 'Learn with help'}
                  </Button>
                ) : null}
              </>
            ) : null}
          </>
        )}
      </ActionBar>
    </main>
  );
}
