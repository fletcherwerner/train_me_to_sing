import { act, cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { playCallClip, playExercise } from '../../../audio/exercisePlayer';
import type { PitchFrame } from '../../../audio/pitch/PitchSource';
import type { ResolvedExercise } from '../../../core/exercise/types';
import type { PitchGraphProps } from '../../components/PitchGraph';
import { CompetitionRun } from './CompetitionRun';
import type { CompetitionMic } from './useCompetitionMic';

vi.mock('../../../audio/exercisePlayer', () => ({ playCallClip: vi.fn(), playExercise: vi.fn() }));
// No Web Audio in jsdom: the clock stands still until a test moves it.
let clock = 0;
vi.mock('../../../audio/audioEngine', () => ({
  now: () => clock,
  unlockAudio: () => Promise.resolve(),
  watchAudioClock: () => () => undefined,
  setLoseMicHook: () => undefined,
}));

/** The live graph's props at its last render (S14). The graph itself has its own tests. */
let graph: PitchGraphProps | null = null;
vi.mock('../../components/PitchGraph', () => ({
  PitchGraph: (props: PitchGraphProps) => {
    graph = props;
    return null;
  },
  GraphLegend: () => null,
  ResultsGraph: () => null,
}));

/** One entry per preview started: the notes asked for and its stop. */
let previews: { midis: number[]; stop: ReturnType<typeof vi.fn<() => void>> }[] = [];

beforeEach(() => {
  previews = [];
  vi.mocked(playCallClip).mockImplementation((ex: ResolvedExercise) => {
    const stop = vi.fn<() => void>();
    previews.push({ midis: ex.notes.map((n) => n.midi), stop });
    return { endSec: ex.totalSec, stop };
  });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

const source = { start: () => Promise.resolve(), stop: () => undefined, subscribe: () => () => undefined };
const mic: CompetitionMic = {
  source: null,
  connect: vi.fn(() => Promise.resolve()),
  current: () => source,
  drop: () => undefined,
  setOnLost: () => undefined,
};
const prepare = vi.fn(() => Promise.resolve<string | null>(null));

const view = (leaving = false) => (
  <MemoryRouter>
    <CompetitionRun
      names={['Maya', 'Ben']}
      tonic={60}
      mic={mic}
      prepare={prepare}
      leaving={leaving}
      onBack={() => undefined}
      onScoredChange={() => undefined}
      onNewCompetition={() => undefined}
    />
  </MemoryRouter>
);

const group = () => screen.getByRole('radiogroup', { name: 'Octave' });
const option = (name: string) => screen.getByRole('radio', { name });
const checked = () => screen.getAllByRole('radio').filter((r) => r.getAttribute('aria-checked') === 'true');

describe('CompetitionRun: the octave choice (S13)', () => {
  it('is a radio group with Middle checked, and nothing plays until an octave is chosen', () => {
    render(view());
    expect(screen.getAllByRole('radio').map((r) => r.textContent)).toEqual(['Low · C3', 'Middle · C4', 'High · C5']);
    expect(checked()).toEqual([option('Middle · C4')]);
    // Only the checked option is in the Tab order.
    expect(screen.getAllByRole('radio').map((r) => r.tabIndex)).toEqual([-1, 0, -1]);
    expect(group()).not.toHaveAttribute('data-previewed');
    expect(playCallClip).not.toHaveBeenCalled();
  });

  it('a tap selects and previews; a second tap replays; the earlier preview is stopped', () => {
    render(view());
    fireEvent.click(option('Low · C3'));
    expect(checked()).toEqual([option('Low · C3')]);
    expect(group()).toHaveAttribute('data-previewed', '48');
    fireEvent.click(option('Low · C3'));
    fireEvent.click(option('High · C5'));
    expect(group()).toHaveAttribute('data-previewed', '72');
    expect(previews.map((p) => p.midis)).toEqual([
      [48, 50, 52],
      [48, 50, 52],
      [72, 74, 76],
    ]);
    expect(previews.map((p) => p.stop.mock.calls.length)).toEqual([1, 1, 0]);
    // No microphone is opened for a preview.
    expect(prepare).not.toHaveBeenCalled();
    expect(mic.connect).not.toHaveBeenCalled();
  });

  it('the arrow keys move the selection, wrap round, take focus and preview', () => {
    render(view());
    option('Middle · C4').focus();
    const press = (key: string) => fireEvent.keyDown(document.activeElement!, { key });
    press('ArrowRight');
    expect(option('High · C5')).toHaveFocus();
    expect(checked()).toEqual([option('High · C5')]);
    press('ArrowDown');
    expect(option('Low · C3')).toHaveFocus();
    press('ArrowLeft');
    expect(checked()).toEqual([option('High · C5')]);
    press('ArrowUp');
    expect(checked()).toEqual([option('Middle · C4')]);
    expect(previews.map((p) => p.midis[0])).toEqual([72, 48, 72, 60]);
  });

  it('"Skip" stops the preview, and the next singer starts at Middle', () => {
    render(view());
    fireEvent.click(option('Low · C3'));
    fireEvent.click(screen.getByTestId('turn-skip'));
    expect(previews[0].stop).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('turn-handoff')).toHaveTextContent('Pass to Ben');
    expect(checked()).toEqual([option('Middle · C4')]);
    expect(group()).not.toHaveAttribute('data-previewed');
  });

  it('the leave dialog stops the preview and keeps the choice', () => {
    const { rerender } = render(view());
    fireEvent.click(option('High · C5'));
    rerender(view(true));
    expect(previews[0].stop).toHaveBeenCalledTimes(1);
    expect(group()).not.toHaveAttribute('data-previewed');
    expect(checked()).toEqual([option('High · C5')]);
  });

  it('leaving the screen stops the preview', () => {
    const { unmount } = render(view());
    fireEvent.click(option('Low · C3'));
    unmount();
    expect(previews[0].stop).toHaveBeenCalledTimes(1);
  });

  it('"I’m ready" stops the preview once and plays the turn in the chosen octave', async () => {
    vi.mocked(playExercise).mockReturnValue({
      startSec: 5,
      callStartSec: 0,
      callEndSec: 4,
      endSec: 10,
      stop: () => undefined,
      done: new Promise<void>(() => undefined),
    });
    const { unmount } = render(view());
    fireEvent.click(option('Low · C3'));
    await act(async () => {
      fireEvent.click(screen.getByTestId('turn-ready'));
    });
    const ex = vi.mocked(playExercise).mock.calls[0][0];
    expect(ex.notes.map((n) => n.midi)).toEqual([48, 50, 52]);
    expect(screen.getByTestId('note-guide-note')).toHaveTextContent('C3');
    // The preview's stop silences the whole piano, so it must not run again and cut the turn off.
    unmount();
    expect(previews[0].stop).toHaveBeenCalledTimes(1);
  });
});

describe('CompetitionRun: the pitch graph (S14)', () => {
  beforeEach(() => {
    clock = 0;
    graph = null;
  });

  it('holds still with no line in the call, draws none in the count-in, then folds the chosen octave', async () => {
    const listeners: ((f: PitchFrame) => void)[] = [];
    const heard = {
      ...source,
      subscribe: (cb: (f: PitchFrame) => void) => {
        listeners.push(cb);
        return () => undefined;
      },
    };
    vi.mocked(playExercise).mockReturnValue({
      startSec: 8,
      callStartSec: 0,
      callEndSec: 5,
      endSec: 13,
      stop: () => undefined,
      done: new Promise<void>(() => undefined),
    });
    const current = vi.spyOn(mic, 'current').mockReturnValue(heard);
    render(view());
    fireEvent.click(option('Low · C3'));
    await act(async () => {
      fireEvent.click(screen.getByTestId('turn-ready'));
    });
    expect(screen.getByTestId('run-status')).toHaveTextContent('Listen…');
    expect(graph!.showSung).toBe(false);
    // Standing still at beat 0, so the three notes are in view while the piano plays them.
    expect(graph!.startSec).toBeNull();
    expect(screen.getByTestId('note-labels')).toHaveTextContent('Sung: —');
    const hear = (tSec: number) => act(() => listeners.forEach((cb) => cb({ tSec, midi: 24, clarity: 1, rms: 0.1 })));

    // The count-in: timed to the sing-back now, and a voice draws nothing.
    clock = 6;
    await waitFor(() => expect(graph!.startSec).toBe(8));
    expect(graph!.showSung).toBe(false);
    // Half a second before beat 0: recorded, but with no pitch.
    hear(7.5);
    expect(graph!.frames!.map((f) => f.midi)).toEqual([null]);

    clock = 8.5;
    await waitFor(() => expect(graph!.showSung).toBe(true));
    expect(graph!.exercise.notes.map((n) => n.midi)).toEqual([48, 50, 52]);
    expect(graph!.range).toEqual({ lowMidi: 48, highMidi: 52 });

    // Two octaves below: the graph gets it folded onto the target.
    hear(8.5);
    expect(graph!.frames!.map((f) => f.midi)).toEqual([null, 48]);
    current.mockRestore();
  });
});
