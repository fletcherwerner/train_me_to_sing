import { useEffect, useMemo, useRef, useState } from 'react';
import { createPitchSource, clearSimExercise } from '../../../audio/pitch';
import type { PitchSource } from '../../../audio/pitch/PitchSource';

export interface CompetitionMic {
  /** The live source, or null before Start, after a lost mic and once released. */
  source: PitchSource | null;
  /** Opens the microphone (asking permission) unless it is already open. Throws as the source does. */
  connect(): Promise<void>;
  /** The source as it is right now, which may be newer than `source` in this render. */
  current(): PitchSource | null;
  drop(): void;
  /** Called when the microphone goes away by itself. */
  setOnLost(cb: (() => void) | null): void;
}

/** One microphone for the whole competition. Leaving the screen stops it. */
export function useCompetitionMic(): CompetitionMic {
  const [source, setSource] = useState<PitchSource | null>(null);
  const sourceRef = useRef<PitchSource | null>(null);
  const offLostRef = useRef<(() => void) | null>(null);
  const onLostRef = useRef<(() => void) | null>(null);
  const aliveRef = useRef(true);

  const actions = useMemo(() => {
    const release = () => {
      offLostRef.current?.();
      offLostRef.current = null;
      sourceRef.current?.stop();
      sourceRef.current = null;
    };
    const drop = () => {
      release();
      setSource(null);
    };
    return {
      release,
      drop,
      async connect() {
        if (sourceRef.current) return;
        const src = createPitchSource();
        await src.start();
        if (!aliveRef.current) {
          src.stop(); // left the screen while the permission prompt was open
          return;
        }
        release();
        sourceRef.current = src;
        offLostRef.current =
          src.onLost?.(() => {
            drop();
            onLostRef.current?.();
          }) ?? null;
        setSource(src);
      },
      current: () => sourceRef.current,
      setOnLost(cb: (() => void) | null) {
        onLostRef.current = cb;
      },
    };
  }, []);

  useEffect(() => {
    aliveRef.current = true;
    return () => {
      aliveRef.current = false;
      actions.release();
      clearSimExercise();
    };
  }, [actions]);

  return useMemo(
    () => ({
      source,
      connect: actions.connect,
      current: actions.current,
      drop: actions.drop,
      setOnLost: actions.setOnLost,
    }),
    [source, actions],
  );
}
