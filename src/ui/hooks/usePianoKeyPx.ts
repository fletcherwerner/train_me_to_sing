import { useEffect, useState } from 'react';

/**
 * How tall the keys of a training piano are, in screen pixels (UR-01): large enough to read at arm's length,
 * trimmed only on a short window so a run still fits above the action bar (UR-22).
 */
export function pianoKeyPx(width: number, height: number): number {
  if (width < 720) return height >= 780 ? 88 : height >= 720 ? 72 : 46;
  return height >= 780 ? 92 : 72;
}

export function usePianoKeyPx(): number {
  const [size, setSize] = useState(() => pianoKeyPx(window.innerWidth, window.innerHeight));
  useEffect(() => {
    const update = () => setSize(pianoKeyPx(window.innerWidth, window.innerHeight));
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, []);
  return size;
}
