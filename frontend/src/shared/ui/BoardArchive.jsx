import { useRef, useState } from 'react';
import { BoardDate, BoardDialog, BoardNavigation } from './BoardDialog';
import { Icon } from './Icon';
import { Pagination } from './Pagination';
import { PageFilters, useFilterDraft } from './PageFilters';
import { OperationsEditButton } from '../../features/support/ui/OperationsEditor';

export const boardPageSize = 8;
const pageSize = boardPageSize;
const normalize = (text) => text.trim().toLocaleLowerCase('ko-KR');

export function BoardArchive({ title, posts, initialPost, onPostChange, searchable = false, operations }) {
  const archive = useRef(null);
  const [selectedId, setSelectedId] = useState(initialPost?.id ?? null);
  const selected = posts.find(({ id }) => id === selectedId);
  const filters = useFilterDraft({ category: '', scope: 'all', query: '' });
  const { category, scope, query } = filters.applied;
  const [page, setPage] = useState(() => Math.max(0, Math.floor(posts.findIndex((post) => post.id === initialPost?.id) / pageSize)));
  const categories = [...new Set(posts.map((post) => post.category))];
  const keyword = normalize(query);
  const filtered = posts.filter((post) => {
    if (category && post.category !== category) return false;
    const fields = scope === 'title' ? [post.title] : scope === 'body' ? [post.summary, post.body] : [post.title, post.summary, post.body];
    return fields.some((field) => normalize(field).includes(keyword));
  });
  const index = filtered.findIndex((post) => post.id === selected?.id);
  const pageCount = Math.ceil(filtered.length / pageSize);
  const currentPage = Math.max(0, Math.min(page, pageCount - 1));
  const shown = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);

  function select(post) {
    setSelectedId(post?.id ?? null);
    onPostChange?.(post);
  }

  function close() {
    const postPage = Math.floor(index / pageSize);
    select(null);
    if (postPage >= 0 && postPage !== currentPage) {
      setPage(postPage);
      requestAnimationFrame(() => archive.current?.querySelectorAll('.board-list-row')[index % pageSize]?.focus());
    }
  }

  const controls = (
          <div className="filter-fields" role="group" aria-label={`${title} 검색과 필터`}>
            <label>글 분류<select value={filters.draft.category} onChange={(event) => filters.edit({ category: event.target.value })}>
              <option value="">전체 분류</option>
              {categories.map((name) => <option key={name}>{name}</option>)}
            </select></label>
            <label>검색 범위<select value={filters.draft.scope} onChange={(event) => filters.edit({ scope: event.target.value })}>
              <option value="all">제목과 내용</option>
              <option value="title">제목만</option>
              <option value="body">내용만</option>
            </select></label>
            <label>{title} 검색<input type="search" placeholder="검색어를 입력하세요" value={filters.draft.query}
              onChange={(event) => filters.edit({ query: event.target.value })} /></label>
          </div>
  );
  const list = (
      <section ref={archive} className="service-info-panel board-archive" aria-label={`${title} 목록`}>
        {searchable && <p className="board-note board-results" role="status">{filtered.length}건{pageCount > 0 && ` · ${currentPage + 1}/${pageCount}페이지`}</p>}
        <ul>
          {shown.map((post) => (
            <li key={post.id}>
              <button className="board-list-row" type="button" onClick={() => select(post)}>
                <span className="board-category">{post.category}</span>
                <span className="board-list-copy"><strong>{post.title}</strong><span>{post.summary}</span></span>
                <BoardDate value={post.date} />
                <Icon name="right" size={17} />
              </button>
            </li>
          ))}
        </ul>
        {!shown.length && <p className="board-note board-empty">조건에 맞는 글이 없어요.</p>}
        <Pagination page={currentPage} count={pageCount} label={`${title} 페이지`} onChange={(nextPage) => {
          setPage(nextPage);
          archive.current?.scrollIntoView({ block: 'start' });
        }} />
      </section>
  );
  return (
    <>
      {operations && <div className="operations-inline"><a className="button button-outline" href={`/admin/${operations}`}>{operations === 'notices' ? '공지 관리' : '소식 관리'}</a></div>}
      {searchable ? <PageFilters controls={controls} onApply={() => { filters.apply(); setPage(0); }} onReset={() => { filters.reset(); setPage(0); }}>{list}</PageFilters> : list}
      {selected && (
        <BoardDialog label={title} title={selected.title} postId={selected.id} onClose={close}
          badge={<span className="board-category">{selected.category}</span>}
          meta={[[ '작성자', '메이플듀 운영팀' ], [ '등록일', <BoardDate value={selected.date} /> ]]}
          footer={<BoardNavigation items={filtered} index={index} onSelect={select} onClose={close} />}>
          <p className="board-lead">{selected.summary}</p>
          {selected.body.split('\n\n').map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {selected.link && <a className="button button-outline" href={selected.link.href}>{selected.link.label}</a>}
          {operations && <div className="operations-board-edit"><OperationsEditButton section={operations} record={selected}
            onSaved={(updated) => { if (updated.state !== 'active') close(); }} /></div>}
        </BoardDialog>
      )}
    </>
  );
}
