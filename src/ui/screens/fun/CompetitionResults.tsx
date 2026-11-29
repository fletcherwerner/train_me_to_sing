import { useEffect, type MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { rankPlayers, winnerLine, type Player } from '../../../core/fun/competition';
import { LessonHeader } from '../../components/LessonHeader';

const MEDALS: Record<number, string> = { 1: '🥇', 2: '🥈', 3: '🥉' };

export function CompetitionResults({
  players,
  notes,
  onPlayAgain,
  onNewCompetition,
  onBack,
}: {
  players: Player[];
  /** How many notes each singer had to sing. */
  notes: number;
  onPlayAgain: () => void;
  onNewCompetition: () => void;
  onBack: (e: MouseEvent) => void;
}) {
  const { search } = useLocation();
  const ranked = rankPlayers(players);
  const winner = winnerLine(ranked);
  // The previous screen may have been scrolled: the list starts at the top.
  useEffect(() => {
    document.documentElement.scrollTop = 0;
  }, []);

  return (
    <main className="dev-page competition">
      <LessonHeader title="Leaderboard" onBack={onBack} />
      <ol className="leaderboard" data-testid="leaderboard">
        {ranked.map((p) => (
          // Names are unique within a competition (finalNames).
          <li key={p.name} className="leaderboard__row" data-testid="leaderboard-row">
            <span className="leaderboard__rank">
              {p.rank === null ? (
                <span aria-hidden="true">–</span>
              ) : (
                <>
                  {MEDALS[p.rank] ? <span aria-hidden="true">{MEDALS[p.rank]}</span> : null}
                  <span>
                    <span className="visually-hidden">Rank </span>
                    {p.rank}
                  </span>
                </>
              )}
            </span>
            <span className="leaderboard__name">{p.name}</span>
            {p.skipped ? (
              <span className="leaderboard__skipped">skipped</span>
            ) : (
              <>
                <span className="leaderboard__percent">{p.percent}%</span>
                <span className="leaderboard__hits">
                  {p.hits}/{notes} notes
                </span>
                <span className="leaderboard__track" aria-hidden="true">
                  <span className="leaderboard__bar" style={{ width: `${p.percent}%` }} />
                </span>
              </>
            )}
          </li>
        ))}
      </ol>
      {winner ? (
        <p className="leaderboard__winner" data-testid="leaderboard-winner">
          {winner}
        </p>
      ) : null}
      <p className="competition-actions">
        <button type="button" className="btn btn--primary" onClick={onPlayAgain}>
          Play again
        </button>
        <button type="button" className="btn" onClick={onNewCompetition}>
          New competition
        </button>
        <Link to={{ pathname: '/', search }} className="nav-link" onClick={onBack}>
          Back to lessons
        </Link>
      </p>
    </main>
  );
}
