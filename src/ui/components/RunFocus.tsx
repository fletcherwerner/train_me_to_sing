import { useMemo } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getLesson } from '../../content/registry';
import { runFocus } from '../../core/insights/runFocus';
import type { RunRecord } from '../../core/insights/types';
import { INSIGHT_OPTS } from '../insightOptions';
import './RunFocus.css';

/**
 * "Focus next": one or two areas from a finished run, each with evidence, a tip and a suggested lesson.
 * `max` caps the areas. `fallbackTip` is used when the best line has no tip of its own, so results always give
 * exactly one thing to do from here (UR-14) without a second "Tip:" elsewhere.
 */
export function RunFocus({
  run,
  links = true,
  max,
  fallbackTip,
}: {
  run: RunRecord;
  links?: boolean;
  max?: number;
  fallbackTip?: string;
}) {
  const { search } = useLocation();
  const items = useMemo(() => runFocus(run, INSIGHT_OPTS).slice(0, max), [run, max]);
  return (
    <section className="run-focus" data-testid="run-focus" aria-label="Focus next">
      <h3 className="run-focus__title">Focus next</h3>
      <ul className="run-focus__list">
        {items.map((it, i) => {
          const lesson = it.lessonId ? getLesson(it.lessonId) : undefined;
          const tip = it.tip ?? (i === 0 ? fallbackTip : undefined);
          return (
            <li key={it.id} className="run-focus__item" data-testid={`run-focus-${it.id}`}>
              <strong>{it.name}:</strong> <span>{it.evidence}</span>
              {tip ? (
                <>
                  {' '}
                  <span className="run-focus__tip" data-testid={i === 0 ? 'results-tip' : undefined}>
                    {tip}
                  </span>
                </>
              ) : null}
              {links && it.micCheck ? (
                <>
                  {' '}
                  <Link className="run-focus__link" to={{ pathname: '/mic-check', search }} data-testid="run-focus-mic">
                    Mic check
                  </Link>
                </>
              ) : null}
              {links && lesson && run.lessonId !== lesson.id ? (
                <>
                  {' '}
                  <Link className="run-focus__link" to={{ pathname: `/lesson/${lesson.id}`, search }}>
                    Practise: {lesson.title}
                  </Link>
                </>
              ) : null}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
