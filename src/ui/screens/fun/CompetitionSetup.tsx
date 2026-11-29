import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KEY_NAMES, MAX_COMPETITORS, MAX_NAME_LENGTH, MIN_COMPETITORS } from '../../../core/fun/competition';
import { hasPassedMicCheck } from '../../../storage/micCheck';

export interface CompetitionDraft {
  count: number;
  /** Always 20 entries: names stay when the count goes down and comes back. */
  names: string[];
  /** 0 = C … 11 = B. */
  keyPc: number;
}

export function CompetitionSetup({
  draft,
  onChange,
  onStart,
  starting,
}: {
  draft: CompetitionDraft;
  onChange: (d: CompetitionDraft) => void;
  onStart: () => void;
  starting: boolean;
}) {
  const { search } = useLocation();
  const [micChecked] = useState(hasPassedMicCheck);
  const { count, names, keyPc } = draft;
  const setCount = (n: number) => onChange({ ...draft, count: Math.min(MAX_COMPETITORS, Math.max(MIN_COMPETITORS, n)) });

  return (
    <form
      className="competition-setup"
      onSubmit={(e) => {
        e.preventDefault();
        if (!starting) onStart();
      }}
    >
      <div className="competition-setup__count" role="group" aria-labelledby="competitors-label">
        <span id="competitors-label" className="competition-setup__label">
          Competitors
        </span>
        <button
          type="button"
          className="btn competition-setup__step"
          aria-label="One competitor fewer"
          disabled={count <= MIN_COMPETITORS}
          onClick={() => setCount(count - 1)}
        >
          −
        </button>
        <output className="competition-setup__number" data-testid="competitor-count" aria-live="polite">
          {count}
        </output>
        <button
          type="button"
          className="btn competition-setup__step"
          aria-label="One competitor more"
          disabled={count >= MAX_COMPETITORS}
          onClick={() => setCount(count + 1)}
        >
          +
        </button>
      </div>

      <ol className="competition-setup__names">
        {names.slice(0, count).map((name, i) => (
          // The fields never reorder, so the position is the key.
          <li key={i}>
            <label>
              <span className="competition-setup__index" aria-hidden="true">
                {i + 1}
              </span>
              <input
                type="text"
                aria-label={`Name of competitor ${i + 1}`}
                data-testid={`competitor-name-${i + 1}`}
                value={name}
                maxLength={MAX_NAME_LENGTH}
                placeholder={`Singer ${i + 1}`}
                autoComplete="off"
                enterKeyHint="done"
                // A tap selects the whole name, so typing replaces "Singer 1".
                onFocus={(e) => e.target.select()}
                onChange={(e) => onChange({ ...draft, names: names.map((n, j) => (j === i ? e.target.value : n)) })}
                // Enter in a name field must not start the competition.
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    e.currentTarget.blur();
                  }
                }}
              />
            </label>
          </li>
        ))}
      </ol>

      <p>
        <label className="competition-setup__label">
          Key:{' '}
          <select
            data-testid="competition-key"
            value={keyPc}
            onChange={(e) => onChange({ ...draft, keyPc: Number(e.target.value) })}
          >
            {KEY_NAMES.map((k, i) => (
              <option key={k} value={i}>
                {k}
              </option>
            ))}
          </select>
        </label>
      </p>
      <p className="competition-setup__tip">Everyone sings do–re–mi once. Sing in whatever octave suits your voice.</p>
      <p className="competition-actions">
        <button type="submit" className="btn btn--primary" data-testid="competition-start" disabled={starting}>
          Start
        </button>
        {micChecked ? null : (
          <Link to={{ pathname: '/mic-check', search }} className="nav-link competition-setup__mic">
            Check the mic first
          </Link>
        )}
      </p>
    </form>
  );
}
