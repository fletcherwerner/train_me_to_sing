import { useState } from 'react';
import {
  ActionBar,
  Badge,
  BADGE_ICONS,
  Button,
  Card,
  ChoiceGroup,
  ConfirmDialog,
  EmptyState,
  ICON_NAMES,
  Icon,
  IconButton,
  ListRow,
  ProgressBar,
  ProgressRing,
  RadioGroup,
  SegmentedControl,
  Select,
  Slider,
  Stepper,
  TextField,
  Toast,
  type BadgeStatus,
} from '../../components/kit';

const STATUSES = Object.keys(BADGE_ICONS) as BadgeStatus[];
const STATUS_TEXT: Record<BadgeStatus, string> = {
  passed: 'Passed · 92%',
  progress: 'Practise · Best 80%',
  due: 'Review due',
  new: 'Not started',
  unavailable: "Doesn't fit: needs 7 semitones",
  next: 'Next',
};

/** `#/dev/ui`: every component of the kit in each state, so it can be checked in light and dark. Not linked from the app. */
export function UiDev() {
  const [count, setCount] = useState(3);
  const [radio, setRadio] = useState<'a' | 'b'>('a');
  const [slider, setSlider] = useState(120);
  const [choice, setChoice] = useState<'low' | 'middle' | 'high'>('middle');
  const [dialog, setDialog] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  return (
    <main className="screen has-action-bar" data-testid="ui-showcase">
      <h1>Component showcase</h1>
      <div className="stack">
        <Card title="Colours">
          <ul className="showcase__swatches">
            {['bg', 'surface', 'surface-2', 'primary', 'accent', 'accent-soft', 'hit', 'hit-soft', 'miss', 'miss-soft', 'danger', 'target', 'sung'].map((c) => (
              <li key={c}>
                <span className="showcase__swatch" style={{ background: `var(--${c})` }} />
                {c}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Type scale">
          <p style={{ fontSize: 'var(--text-xs)' }}>text-xs: labels and captions</p>
          <p style={{ fontSize: 'var(--text-sm)' }}>text-sm</p>
          <p style={{ fontSize: 'var(--text-md)' }}>text-md: body</p>
          <p style={{ fontSize: 'var(--text-lg)', fontWeight: 600 }}>text-lg: card titles</p>
          <p style={{ fontSize: 'var(--text-xl)', fontWeight: 700 }}>text-xl: screen titles</p>
          <p style={{ fontSize: 'var(--text-2xl)', fontWeight: 700 }}>text-2xl</p>
          <p style={{ fontSize: 'var(--text-display)', fontWeight: 700 }}>G#3</p>
        </Card>
        <Card title="Buttons">
          <div className="row-wrap">
            <Button variant="primary">Primary</Button>
            <Button>Secondary</Button>
            <Button variant="ghost">Ghost</Button>
            <Button variant="danger">Danger</Button>
            <Button variant="primary" disabled>
              Disabled
            </Button>
          </div>
          <div className="row-wrap showcase__gap">
            <Button variant="primary" size="lg" icon="play">
              Large with icon
            </Button>
            <Button icon="replay">Replay</Button>
            <IconButton icon="info" label="About this" />
          </div>
        </Card>
        <Card title="Icons">
          <ul className="showcase__icons">
            {ICON_NAMES.map((n) => (
              <li key={n}>
                <Icon name={n} size={24} /> {n}
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Badges">
          <div className="row-wrap">
            {STATUSES.map((s) => (
              <Badge key={s} status={s}>
                {STATUS_TEXT[s]}
              </Badge>
            ))}
          </div>
        </Card>
        <Card title="List rows and cards">
          <div className="stack stack--tight">
            <ListRow title="Find one note" sub="4 targets" trailing={<Badge status="next">Next</Badge>} to="/lessons" next />
            <ListRow title="Sol–mi" sub="3 notes" trailing={<Badge status="passed">Passed · 98%</Badge>} to="/lessons" />
            <ListRow title="Five-note scale" sub="9 notes" trailing={<Badge status="unavailable">Doesn&apos;t fit</Badge>} disabled />
            <Card to="/lessons">
              <strong>A whole-card link</strong>
            </Card>
            <Card tone="accent" title="Accent card">
              <p>Warm highlight.</p>
            </Card>
          </div>
        </Card>
        <Card title="Progress">
          <div className="row-wrap">
            <ProgressRing value={2} max={4} size={64}>
              2
            </ProgressRing>
            <ProgressRing value={4} max={4} size={64} tone="hit">
              <Icon name="check" size={24} />
            </ProgressRing>
            <ProgressBar value={3} max={7} label="3 of 7 passed" />
          </div>
        </Card>
        <Card title="Steps">
          <SegmentedControl
            label="Lesson steps"
            current="weDo"
            segments={[
              { id: 'iDo', label: 'I do' },
              { id: 'weDo', label: 'We do' },
              { id: 'youDo', label: 'You do' },
            ]}
          />
        </Card>
        <Card title="Single choice">
          <ChoiceGroup
            label="Octave"
            value={choice}
            onSelect={setChoice}
            options={[
              { value: 'low', label: 'Low · C3' },
              { value: 'middle', label: 'Middle · C4' },
              { value: 'high', label: 'High · C5' },
            ]}
          />
        </Card>
        <Card title="Fields">
          <Stepper label="Competitors" value={count} min={1} max={5} onChange={setCount} />
          <TextField label="Name" hint="A hint under the field" defaultValue="Sam" />
          <Select label="Key" defaultValue="C">
            <option>C</option>
            <option>D</option>
          </Select>
          <RadioGroup
            legend="Start with"
            name="showcase-radio"
            value={radio}
            onChange={setRadio}
            options={[
              { value: 'a', label: 'Start fresh' },
              { value: 'b', label: 'Copy current progress' },
            ]}
          />
          <Slider label="Delay" output={`${slider} ms`} min={0} max={500} step={10} value={slider} onChange={(e) => setSlider(Number(e.target.value))} />
        </Card>
        <Card title="Dialog, toast and empty state">
          <div className="row-wrap">
            <Button onClick={() => setDialog(true)}>Open dialog</Button>
            <Button onClick={() => setToast(`Progress exported (${Date.now() % 1000})`)}>Show toast</Button>
          </div>
          <EmptyState icon="mic" action={<Button>An action</Button>}>
            Nothing here yet. This is an empty state.
          </EmptyState>
        </Card>
        <p className="tuner-error">An error is explained in a soft coral box, never saturated red.</p>
      </div>
      {dialog ? (
        <ConfirmDialog
          title="Reset progress?"
          text={<p>This is how a confirmation looks.</p>}
          confirmLabel="Yes, reset"
          danger
          onCancel={() => setDialog(false)}
          onConfirm={() => setDialog(false)}
        />
      ) : null}
      <Toast message={toast} />
      <ActionBar>
        <Button variant="primary" size="lg">
          Action bar primary
        </Button>
        <Button>Secondary</Button>
      </ActionBar>
    </main>
  );
}
