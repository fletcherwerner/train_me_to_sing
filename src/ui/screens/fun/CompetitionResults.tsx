import { useEffect, type MouseEvent } from 'react';
import { useLocation } from 'react-router-dom';
import { rankPlayers, winnerLine, type Player } from '../../../core/fun/competition';
import { LessonHeader } from '../../components/LessonHeader';
import { ActionBar, Button, ButtonLink, ListRow } from '../../components/kit';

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
    <main className="screen competition has-action-bar">
      <LessonHeader title="Leaderboard" onBack={onBack} parent="/" />
      <ol className="leaderboard" data-testid="leaderboard">
        {ranked.map((p) => (
          // Names are unique within a competition (finalNames).
          <li key={p.name} data-testid="leaderboard-row">
            <ListRow
              title={
                <span className="leaderboard__who">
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
                  <span>{p.name}</span>
                </span>
              }
              sub={
                p.skipped ? undefined : (
                  <span className="leaderboard__track" aria-hidden="true">
                    <span className="leaderboard__bar" style={{ width: `${p.percent}%` }} />
                  </span>
                )
              }
              trailing={
                p.skipped ? (
                  <span className="leaderboard__skipped">skipped</span>
                ) : (
                  <span className="leaderboard__score">
                    <span className="leaderboard__percent">{p.percent}%</span>
                    <span className="leaderboard__hits">
                      {p.hits}/{notes} notes
                    </span>
                  </span>
                )
              }
            />
          </li>
        ))}
      </ol>
      {winner ? (
        <p className="leaderboard__winner" data-testid="leaderboard-winner">
          {winner}
        </p>
      ) : null}
      <ActionBar>
        <Button variant="primary" size="lg" onClick={onPlayAgain}>
          Play again
        </Button>
        <Button onClick={onNewCompetition}>New competition</Button>
        <ButtonLink variant="ghost" to={{ pathname: '/', search }} onClick={onBack}>
          Back to Today
        </ButtonLink>
      </ActionBar>
    </main>
  );
}
