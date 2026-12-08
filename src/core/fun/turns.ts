import type { Octave, Player, TurnScore } from './competition';

/** The competition's turn flow (E18 C) as a pure state machine. Held in memory only. */

export type TurnPhase =
  | 'handoff' // "Pass to Maya"
  | 'turn' // listen, count-in, sing
  | 'silent' // nothing heard: one retry is offered
  | 'result'
  | 'leaderboard';

export type Outcome = { kind: 'scored'; score: TurnScore } | { kind: 'skipped' };

export interface CompetitionState {
  names: string[];
  /** The octave each singer has picked (S13), in turn order. */
  octaves: Octave[];
  /** The singer whose turn it is. */
  index: number;
  phase: TurnPhase;
  /** One entry per singer who has finished (scored or skipped). */
  outcomes: Outcome[];
  /** This singer has had their one retry offered. */
  silentUsed: boolean;
  /** Why the last turn was cancelled, shown on the hand-off. */
  notice: string | null;
}

export type CompetitionAction =
  | { type: 'SET_OCTAVE'; octave: Octave } // the current singer's choice, at the hand-off
  | { type: 'READY' } // "I'm ready", or "Try again" after a silent take
  | { type: 'CANCEL'; notice?: string } // Stop, mic lost, audio interrupted
  | { type: 'SCORED'; score: TurnScore }
  | { type: 'SKIP' }
  | { type: 'NEXT' }
  | { type: 'PLAY_AGAIN' };

export function createCompetition(names: string[]): CompetitionState {
  return { names, octaves: names.map((): Octave => 'middle'), index: 0, phase: 'handoff', outcomes: [], silentUsed: false, notice: null };
}

function finishSinger(state: CompetitionState, outcomes: Outcome[]): CompetitionState {
  const last = state.index >= state.names.length - 1;
  return {
    ...state,
    outcomes,
    index: last ? state.index : state.index + 1,
    phase: last ? 'leaderboard' : 'handoff',
    silentUsed: false,
    notice: null,
  };
}

export function competitionReducer(state: CompetitionState, action: CompetitionAction): CompetitionState {
  switch (action.type) {
    case 'SET_OCTAVE':
      return state.phase === 'handoff'
        ? { ...state, octaves: state.octaves.map((o, i) => (i === state.index ? action.octave : o)) }
        : state;
    case 'READY':
      return state.phase === 'handoff' || state.phase === 'silent' ? { ...state, phase: 'turn', notice: null } : state;
    case 'CANCEL':
      return state.phase === 'turn' ? { ...state, phase: 'handoff', notice: action.notice ?? null } : state;
    case 'SCORED': {
      if (state.phase !== 'turn') return state;
      if (action.score.silent && !state.silentUsed) return { ...state, phase: 'silent', silentUsed: true };
      // A second silent take scores nothing, whatever stray frames it held.
      const score = action.score.silent
        ? { ...action.score, accuracy: 0, hits: 0, noteHits: action.score.noteHits.map(() => false) }
        : action.score;
      return { ...state, phase: 'result', outcomes: [...state.outcomes, { kind: 'scored', score }] };
    }
    case 'SKIP':
      return state.phase === 'handoff' ? finishSinger(state, [...state.outcomes, { kind: 'skipped' }]) : state;
    case 'NEXT':
      return state.phase === 'result' ? finishSinger(state, state.outcomes) : state;
    case 'PLAY_AGAIN':
      return state.phase === 'leaderboard' ? { ...createCompetition(state.names), octaves: state.octaves } : state;
  }
}

/** True once any turn has been scored: leaving would lose something. */
export function hasScores(state: CompetitionState): boolean {
  return state.outcomes.some((o) => o.kind === 'scored');
}

/** The finished singers, in turn order, for ranking. */
export function playersOf(state: CompetitionState): Player[] {
  return state.outcomes.map((o, i) =>
    o.kind === 'scored'
      ? { name: state.names[i], accuracy: o.score.accuracy, hits: o.score.hits }
      : { name: state.names[i], accuracy: 0, hits: 0, skipped: true },
  );
}
