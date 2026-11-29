import type { MouseEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';

/** "‹ Lessons": the one way back to Home on every screen. Keeps the query string (?sim=...). */
export function BackLink({ onClick }: { onClick?: (e: MouseEvent) => void }) {
  const { search } = useLocation();
  return (
    <Link className="nav-link back-link" to={{ pathname: '/', search }} aria-label="Back to lessons" onClick={onClick}>
      <span aria-hidden="true">‹ </span>Lessons
    </Link>
  );
}
