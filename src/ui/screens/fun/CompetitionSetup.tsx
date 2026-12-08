import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { KEY_NAMES, MAX_COMPETITORS, MAX_NAME_LENGTH, MIN_COMPETITORS } from '../../../core/fun/competition';
import { hasPassedMicCheck } from '../../../storage/micCheck';
import { Button, Select, Stepper, TextField } from '../../components/kit';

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
  onCheckMic,
  starting,
}: {
  draft: CompetitionDraft;
  onChange: (d: CompetitionDraft) => void;
  onStart: () => void;
  /** Called just before the student leaves for the mic check, so the setup can be kept. */
  onCheckMic?: () => void;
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
      <div className="competition-setup__count">
        <span id="competitors-label" className="competition-setup__label">
          Competitors
        </span>
        <Stepper
          label="Competitors"
          value={count}
          min={MIN_COMPETITORS}
          max={MAX_COMPETITORS}
          onChange={setCount}
          decreaseLabel="One competitor fewer"
          increaseLabel="One competitor more"
          valueTestId="competitor-count"
        />
      </div>

      <ol className="competition-setup__names">
        {names.slice(0, count).map((name, i) => (
          // The fields never reorder, so the position is the key.
          <li key={i}>
            <TextField
              label={`Name of competitor ${i + 1}`}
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
          </li>
        ))}
      </ol>

      <Select
        label="Key"
        className="competition-setup__key"
        data-testid="competition-key"
        value={keyPc}
        onChange={(e) => onChange({ ...draft, keyPc: Number(e.target.value) })}
      >
        {KEY_NAMES.map((k, i) => (
          <option key={k} value={i}>
            {k}
          </option>
        ))}
      </Select>
      <p className="competition-setup__tip">Everyone sings do–re–mi once. Each singer picks the octave that suits their voice.</p>
      <div className="competition-actions">
        <Button type="submit" variant="primary" size="lg" data-testid="competition-start" disabled={starting}>
          Start
        </Button>
        {micChecked ? null : (
          <Link
            to={{ pathname: '/mic-check', search }}
            className="nav-link competition-setup__mic"
            onClick={() => onCheckMic?.()}
          >
            Check the mic first
          </Link>
        )}
      </div>
    </form>
  );
}
