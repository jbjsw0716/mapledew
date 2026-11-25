import { useEffect, useRef } from 'react';
import { Dialog } from './Dialog';
import './board.css';

const dateInKorea = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul', year: 'numeric', month: '2-digit', day: '2-digit' });

export function BoardDialog({ label, title, postId, onClose, meta, badge, children, footer }) {
  const heading = useRef(null);

  useEffect(() => {
    heading.current?.closest('.dialog-body')?.scrollTo(0, 0);
    heading.current?.focus({ preventScroll: true });
  }, [postId]);

  return (
    <Dialog title={label} icon="diary" className="board-dialog" onClose={onClose}>
      <article className="board-post">
        <header className="board-post-header">
          <div className="board-post-title">
            {badge && <div className="board-post-badge">{badge}</div>}
            <div className="board-title-copy">
              <h3 ref={heading} tabIndex={-1}>{title}</h3>
              {meta && <dl className="board-meta">{meta.map(([name, value]) => (
                <div key={name}><dt>{name}</dt><dd>{value}</dd></div>
              ))}</dl>}
            </div>
          </div>
        </header>
        <div className="board-post-body">{children}</div>
      </article>
      {footer && <div className="board-footer">{footer}</div>}
    </Dialog>
  );
}

export function BoardNavigation({ items, index, onSelect, onClose }) {
  return (
    <nav className="board-navigation" aria-label="게시글 이동">
      <button className="button button-outline" type="button" disabled={index <= 0} onClick={() => onSelect(items[index - 1])}>이전 글</button>
      <button className="button button-dark" type="button" onClick={onClose}>목록으로</button>
      <button className="button button-outline" type="button" disabled={index < 0 || index >= items.length - 1} onClick={() => onSelect(items[index + 1])}>다음 글</button>
    </nav>
  );
}

export function BoardDate({ value }) {
  const date = value.length === 10 ? value : dateInKorea.format(new Date(value));
  return <time dateTime={value}>{date.replaceAll('-', '.')}</time>;
}
