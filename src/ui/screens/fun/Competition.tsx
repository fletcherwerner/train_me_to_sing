import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ensureAudioRunning } from '../../../audio/audioEngine';
import { DEFAULT_COMPETITORS, defaultName, finalNames, keyTonic, MAX_COMPETITORS } from '../../../core/fun/competition';
import { SOUND_PAUSED_MSG } from '../../audioMessages';
import { LessonHeader } from '../../components/LessonHeader';
import { Button, Dialog } from '../../components/kit';
import { CompetitionRun } from './CompetitionRun';
import { CompetitionSetup, type CompetitionDraft } from './CompetitionSetup';
import { useCompetitionMic } from './useCompetitionMic';
import { useLeaveGuard } from './useLeaveGuard';
import '../Lesson.css';
import './Competition.css';

const newDraft = (): CompetitionDraft => ({
  count: DEFAULT_COMPETITORS,
  names: Array.from({ length: MAX_COMPETITORS }, (_, i) => defaultName(i)),
  keyPc: 0,
});

/**
 * The setup typed so far, kept in memory (never localStorage) while the student visits the mic check, so it is
 * still there when they come back (E19 N5). It is read (not taken) as the screen starts, because React may start
 * a screen twice in development, and is cleared once the screen is up, so a later visit starts fresh.
 */
let stashedDraft: CompetitionDraft | null = null;
function takeStashedDraft(): CompetitionDraft | null {
  return stashedDraft;
}

function micError(err: unknown): string {
  const code = err instanceof Error ? err.message : '';
  if (code === 'mic-missing') return 'No microphone was found. Plug one in or check your sound settings, then try again.';
  if (code === 'mic-denied')
    return 'Microphone access denied. Allow microphone access in your browser settings, reload, and try again.';
  return 'We could not start the microphone. Check your settings and try again.';
}

/**
 * The party competition (E18), at #/fun/competition: setup, then the turns and the leaderboard.
 * Everything is component state: closing, reloading or leaving ends it, and nothing is stored.
 */
export function Competition() {
  const [draft, setDraft] = useState<CompetitionDraft>(() => takeStashedDraft() ?? newDraft());
  const [session, setSession] = useState<{ names: string[]; tonic: number } | null>(null);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [scored, setScored] = useState(false);
  useEffect(() => {
    const t = window.setTimeout(() => {
      stashedDraft = null;
    }, 0);
    return () => window.clearTimeout(t);
  }, []);
  const mic = useCompetitionMic();
  const { search } = useLocation();
  const navigate = useNavigate();
  const guard = useLeaveGuard(scored, () => navigate({ pathname: '/', search }, { replace: true }));

  const { connect } = mic;
  /** Makes sure sound and the microphone work. Returns a message when they do not. */
  const prepare = useCallback(async (): Promise<string | null> => {
    if (!(await ensureAudioRunning())) return SOUND_PAUSED_MSG;
    try {
      await connect();
      return null;
    } catch (err) {
      return micError(err);
    }
  }, [connect]);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const start = async () => {
    setError(null);
    setStarting(true);
    const problem = await prepare();
    if (!mounted.current) return;
    setStarting(false);
    if (problem) {
      setError(problem);
      return;
    }
    setSession({ names: finalNames(draft.names.slice(0, draft.count)), tonic: keyTonic(draft.keyPc) });
  };

  /** "New competition": back to setup with the same count, names and key. */
  const newCompetition = () => {
    mic.drop();
    setScored(false);
    setSession(null);
  };

  return (
    <>
      {session ? (
        <CompetitionRun
          names={session.names}
          tonic={session.tonic}
          mic={mic}
          prepare={prepare}
          leaving={guard.asking}
          onBack={guard.onBack}
          onScoredChange={setScored}
          onNewCompetition={newCompetition}
        />
      ) : (
        <main className="screen competition">
          <LessonHeader title="Competition" parent="/" />
          <CompetitionSetup
            draft={draft}
            onChange={setDraft}
            onStart={() => void start()}
            onCheckMic={() => {
              stashedDraft = draft;
            }}
            starting={starting}
          />
          {error ? (
            <p className="tuner-error" role="alert">
              {error}
            </p>
          ) : null}
        </main>
      )}
      {guard.asking ? (
        <Dialog
          title="Leave the competition?"
          onClose={guard.stay}
          actions={
            <>
              <Button variant="primary" onClick={guard.stay} data-testid="leave-stay">
                Stay
              </Button>
              <Button variant="danger" onClick={guard.leave} data-testid="leave-confirm">
                Leave
              </Button>
            </>
          }
        >
          <p>Scores will be lost.</p>
        </Dialog>
      ) : null}
    </>
  );
}
