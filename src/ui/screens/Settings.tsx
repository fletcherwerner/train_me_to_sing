import { useRef, useState, type ChangeEvent } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAppStore } from '../../storage/store';
import type { StoredData } from '../../storage/schema';
import { parseImport, saveExport, summarizeImport } from '../../storage/exportImport';
import { getFileStore } from '../../storage/fileStore';
import { useFileStatus } from '../../storage/fileSync';
import { midiToName } from '../../core/music/notes';
import { ProfilesSection } from '../components/ProfilesSection';
import { Button, ButtonLink, Card, ConfirmDialog, Dialog, Slider, Toast } from '../components/kit';
import './Settings.css';

export function Settings() {
  const range = useAppStore((s) => s.range);
  const resetProgress = useAppStore((s) => s.resetProgress);
  const importProgress = useAppStore((s) => s.importProgress);
  const latencyMs = useAppStore((s) => s.settings.latencyOffsetMs);
  const setLatencyOffset = useAppStore((s) => s.setLatencyOffset);
  const { search } = useLocation();
  const hasFile = getFileStore() !== null;
  const lastFileSaveAt = useFileStatus((s) => s.lastFileSaveAt);
  const fileSaveFailed = useFileStatus((s) => s.fileSaveFailed);
  const [confirming, setConfirming] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const [toast, setToastText] = useState<string | null>(null);
  /** Counts confirmations, so the same words show again when something is done twice. */
  const [toastSeq, setToastSeq] = useState(0);
  const setToast = (text: string | null) => {
    setToastText(text);
    setToastSeq((n) => n + 1);
  };
  const [importError, setImportError] = useState<string | null>(null);
  const [pending, setPending] = useState<StoredData | null>(null);

  const onExport = async () => {
    const s = useAppStore.getState();
    const result = await saveExport({
      version: s.version,
      range: s.range,
      settings: s.settings,
      progress: s.progress,
      importedLessons: s.importedLessons,
    });
    setToast(result === 'shared' ? 'Export shared.' : result === 'downloaded' ? 'Export downloaded.' : 'Export cancelled.');
  };

  const onPickFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    setImportError(null);
    setToast(null);
    setPending(null);
    if (!file) return;
    const result = parseImport(await file.text());
    if (result.ok) setPending(result.data);
    else setImportError(result.error);
  };

  const applyImport = (mode: 'replace' | 'merge') => {
    if (!pending) return;
    importProgress(pending, mode);
    setPending(null);
    setToast(mode === 'merge' ? 'Merged. Your progress was combined.' : 'Replaced. Your progress was imported.');
  };

  return (
    <div className="stack settings">
      <h1>Settings</h1>

      <Card title="Your voice and microphone" className="settings__group">
        <h3>Your range</h3>
        {range ? (
          <p data-testid="settings-range">
            <strong>
              {midiToName(range.lowMidi)} – {midiToName(range.highMidi)}
            </strong>{' '}
            ({range.highMidi - range.lowMidi} semitones)
          </p>
        ) : (
          <p>No range set yet.</p>
        )}
        <p>
          <ButtonLink to={{ pathname: '/range', search }}>Redo range test</ButtonLink>
        </p>

        <h3>Check your microphone</h3>
        <p className="muted">Shows whether we can hear you and which note you sang.</p>
        <p className="row-wrap">
          <ButtonLink to={{ pathname: '/mic-check', search }} icon="mic" data-testid="settings-mic-check">
            Mic check
          </ButtonLink>
          <Link to={{ pathname: '/dev/tuner', search }} className="nav-link">
            Open the tuner
          </Link>
        </p>

        <h3>Timing delay</h3>
        <Slider
          label="Delay"
          output={<output data-testid="latency-value">{latencyMs} ms</output>}
          min={0}
          max={500}
          step={10}
          value={latencyMs}
          onChange={(e) => setLatencyOffset(Number(e.target.value), false)}
          data-testid="latency-slider"
        />
        <p className="row-wrap">
          <Button onClick={() => setLatencyOffset(Math.max(0, latencyMs - 10), false)}>−10</Button>
          <Button onClick={() => setLatencyOffset(Math.min(500, latencyMs + 10), false)}>+10</Button>
          <span className="muted">Range 0–500 ms</span>
        </p>
        <p>
          <ButtonLink to={{ pathname: '/settings/calibrate', search }}>Calibrate timing</ButtonLink>
        </p>
      </Card>

      <Card className="settings__group">
        <ProfilesSection />
      </Card>

      <Card title="Your data" className="settings__group">
        <h3>Move progress between devices</h3>
        {hasFile ? (
          <>
            <p>Saved on this iPhone in Files › On My iPhone › Train Me To Sing › progress.json</p>
            <p data-testid="file-save-status" role="status">
              {fileSaveFailed
                ? "Couldn't save to the file. Your progress is still kept in the app."
                : lastFileSaveAt
                  ? `Last saved: ${new Date(lastFileSaveAt).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })}`
                  : 'Not saved to the file yet in this session.'}
            </p>
            <p>Deleting the app deletes this folder. To keep a copy elsewhere, use Export or copy the file in Files.</p>
          </>
        ) : null}
        <p className="row-wrap">
          <Button onClick={onExport} data-testid="export-button">
            Export progress
          </Button>
          <Button onClick={() => fileRef.current?.click()} data-testid="import-button">
            Import progress
          </Button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            hidden
            data-testid="import-file"
            onChange={onPickFile}
          />
        </p>
        {importError ? (
          <p className="tuner-error" role="alert" data-testid="import-error">
            {importError}
          </p>
        ) : null}
        <p className="muted">Your timing delay is never imported; it belongs to this device.</p>
      </Card>

      <Card title="Danger zone" className="settings__group settings__danger">
        <p>Clear all lesson progress and your practice history. Your range is kept.</p>
        <p>
          <Button variant="danger" onClick={() => setConfirming(true)} data-testid="reset-button">
            Reset progress
          </Button>
        </p>
      </Card>

      {import.meta.env.DEV ? (
        <ul className="settings__dev-links" data-testid="dev-links">
          <li>
            <Link to={{ pathname: '/dev/piano', search }} className="nav-link">
              Piano keyboard
            </Link>
          </li>
          <li>
            <Link to={{ pathname: '/dev/exercise', search }} className="nav-link">
              Exercise playback
            </Link>
          </li>
          <li>
            <Link to={{ pathname: '/dev/attempt', search }} className="nav-link">
              Attempt scoring
            </Link>
          </li>
        </ul>
      ) : null}

      {confirming ? (
        <ConfirmDialog
          title="Reset progress?"
          text={<p>Clear all lesson progress and your practice history (days, time and focus areas)? Your range is kept. This cannot be undone.</p>}
          confirmLabel="Yes, clear progress"
          danger
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            resetProgress();
            setConfirming(false);
            setToast('Progress cleared. Your range was kept.');
          }}
        />
      ) : null}

      {pending ? (
        <Dialog
          title="Import progress"
          onClose={() => setPending(null)}
          data-testid="import-prompt"
          actions={
            <>
              <Button variant="primary" onClick={() => applyImport('merge')}>
                Merge
              </Button>
              <Button onClick={() => setPending(null)}>Cancel</Button>
            </>
          }
          footer={
            <div className="settings__replace">
              <p>Replace deletes the range and progress on this device. This cannot be undone.</p>
              <Button variant="danger" onClick={() => applyImport('replace')}>
                Replace
              </Button>
            </div>
          }
        >
          <p data-testid="import-summary">
            {summarizeImport(pending)}. Merge it with what you have, or replace everything on this device?
          </p>
        </Dialog>
      ) : null}

      <Toast message={toast} seq={toastSeq} />
    </div>
  );
}
