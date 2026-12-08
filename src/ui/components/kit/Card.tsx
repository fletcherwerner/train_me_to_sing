import type { ReactNode } from 'react';
import { Link, type LinkProps } from 'react-router-dom';
import { Icon } from '../Icon';
import './kit.css';

/** A rounded card with an optional title row. Pass `to` to make the whole card one link. */
export function Card({
  title,
  action,
  children,
  to,
  className,
  tone,
  as: Tag = 'section',
  ...rest
}: {
  title?: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
  to?: LinkProps['to'];
  className?: string;
  tone?: 'default' | 'accent';
  as?: 'section' | 'div' | 'article';
  'data-testid'?: string;
  'aria-label'?: string;
  id?: string;
}) {
  const cls = `card${tone === 'accent' ? ' card--accent' : ''}${to ? ' card--link' : ''}${className ? ` ${className}` : ''}`;
  const head =
    title || action ? (
      <div className="card__head">
        {title ? <h2 className="card__title">{title}</h2> : <span />}
        {action}
      </div>
    ) : null;
  if (to) {
    return (
      <Link to={to} className={cls} {...rest}>
        {head}
        <div className="card__body">{children}</div>
        <Icon name="chevron" />
      </Link>
    );
  }
  return (
    <Tag className={cls} {...rest}>
      {head}
      {children}
    </Tag>
  );
}
