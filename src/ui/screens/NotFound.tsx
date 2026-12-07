import { useLocation } from 'react-router-dom';
import { ButtonLink, EmptyState } from '../components/kit';

/** A mistyped address: a friendly page with a way back. */
export function NotFound() {
  const { search } = useLocation();
  return (
    <div className="stack" data-testid="not-found">
      <h1>Not found</h1>
      <EmptyState
        icon="info"
        action={
          <ButtonLink variant="primary" to={{ pathname: '/', search }} data-testid="not-found-home">
            Go to Today
          </ButtonLink>
        }
      >
        We couldn&apos;t find that page. It may have been mistyped.
      </EmptyState>
    </div>
  );
}
