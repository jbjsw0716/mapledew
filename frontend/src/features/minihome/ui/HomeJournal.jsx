import { useEffect, useState } from 'react';
import { Pagination } from '../../../shared/ui/Pagination';
import { Dialog } from '../../../shared/ui/Dialog';
import { albumPhotos, demoPortrait, diarySamples, guestbookEntries } from '../model/homeDemoContent';
import { guestEntryAnchor } from '../model/homeRoutes';
import { Icon } from '../../../shared/ui/Icon';
import { ReportForm } from '../../account/ui/ReportForm';

// 예시 다이어리를 두 편씩 표시한다.
export function HomeDiary({ home, isCompact }) {
  const [page, setPage] = useState(0);
  const entries = [{ ...diarySamples[0], content: home.diary || diarySamples[0].content }, ...diarySamples.slice(1)];
  return (
    <>
      <h2 className="preview-section-title">다이어리</h2>
      <div className="home-entry-list">
        {entries.slice(page * 2, page * 2 + 2).map((entry) => (
          <article className="home-entry" key={entry.date}>
            <time dateTime={entry.date}>{entry.date}</time><h3>{entry.title}</h3><p>{entry.content}</p>
          </article>
        ))}
      </div>
      {!isCompact && <Pagination page={page} count={Math.ceil(entries.length / 2)} onChange={setPage} label="다이어리 페이지" />}
    </>
  );
}

// 사진첩 목록과 확대 보기 모달을 표시한다.
export function HomeAlbum({ isCompact }) {
  const [page, setPage] = useState(0);
  const [photo, setPhoto] = useState(null);
  return (
    <>
      <h2 className="preview-section-title">사진첩</h2>
      <div className="home-album-grid">
        {albumPhotos.slice(page * 2, page * 2 + 2).map((item) => (
          <figure key={item.id}>
            {isCompact ? <img src={item.source} alt={item.title} /> : (
              <button type="button" aria-label={`${item.title} 사진 보기`} onClick={() => setPhoto(item)}>
                <img src={item.source} alt="" />
              </button>
            )}
            <figcaption><strong>{item.title}</strong><time dateTime={item.date}>{item.date}</time></figcaption>
          </figure>
        ))}
      </div>
      {!isCompact && <Pagination page={page} count={Math.ceil(albumPhotos.length / 2)} onChange={setPage} label="사진첩 페이지" />}
      {photo && <Dialog title={photo.title} onClose={() => setPhoto(null)} wide><img className="home-album-full" src={photo.source} alt={photo.title} /></Dialog>}
    </>
  );
}

// 실제 작성 기능이 연결된 페이지에서는 현재 탭의 체험 글을 함께 보여준다.
export function HomeGuestbook({ home, entries = [], actor, isOwner = false, onUpdate, limit, reportSection, reporter = actor }) {
  const [draft, setDraft] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reporting, setReporting] = useState(null);
  const [reportNotice, setReportNotice] = useState('');
  const rows = guestbookEntries(home, entries);
  const anchor = reportSection && location.hash.startsWith('#guest-entry-') ? location.hash.slice(1) : '';
  const linked = anchor && rows.find(({ id }) => guestEntryAnchor(id) === anchor);

  useEffect(() => {
    if (!anchor) return;
    const frame = requestAnimationFrame(() => {
      const entry = document.getElementById(anchor);
      entry?.scrollIntoView({ block: 'center' });
      entry?.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [anchor, home.id]);

  function cancel() {
    setDraft('');
    setEditing(null);
  }

  function save(event) {
    event.preventDefault();
    const text = draft.trim();
    if (!actor || !text) return;

    if (editing !== '') {
      if (onUpdate((current) => ({
        ...current,
        guestEntries: current.guestEntries.map((entry) =>
          entry.id === editing && entry.authorId === actor.id ? { ...entry, text } : entry),
      }))) cancel();
      return;
    }

    const entry = { id: crypto.randomUUID(), date: new Date().toISOString(), authorId: actor.id, name: actor.nickname, text };
    if (onUpdate((current) => ({ ...current, guestEntries: [entry, ...current.guestEntries] }))) cancel();
  }

  function remove() {
    if (!actor) return;
    if (onUpdate((current) => ({
      ...current,
      guestEntries: current.guestEntries.filter((entry) =>
        entry.id !== deleting.id || (!isOwner && entry.authorId !== actor.id)),
    }))) {
      if (editing === deleting.id) cancel();
      setDeleting(null);
    }
  }

  const formattedDate = new Intl.DateTimeFormat('ko-KR', { dateStyle: 'medium', timeStyle: 'short' });

  return (
    <section className="guestbook">
      <div className="guestbook-heading">
        <h2 className="preview-section-title"><Icon name="chat" size={23} /> 방명록 <span className="guestbook-count">{rows.length}</span></h2>
        {actor && editing === null && <button className="button button-outline" type="button" onClick={() => setEditing('')}>
          방명록 쓰기
        </button>}
      </div>
      {anchor && !linked && <p className="home-muted" role="status">이 신고 대상 글을 현재 탭에서 찾을 수 없어요.</p>}
      {reportNotice && <p className="home-muted" role="status">{reportNotice} <a href="/account#my-reports">내 신고 내역</a></p>}
      {editing !== null && actor && <form className="guestbook-form" onSubmit={save}>
        <label htmlFor="guestbook-text">방명록 내용</label>
        <textarea id="guestbook-text" rows={3} maxLength={300} value={draft}
          onChange={(event) => setDraft(event.target.value)} />
        <p className="home-muted">작성한 글은 현재 브라우저 탭에 저장돼요.</p>
        <div className="guestbook-actions">
          <button className="button button-outline" type="button" onClick={cancel}>취소</button>
          <button className="button button-dark" type="submit" disabled={!draft.trim()}>{editing ? '수정 저장' : '등록'}</button>
        </div>
      </form>}
      <div className="home-entry-list guestbook-entries">
        {rows.slice(0, linked ? rows.length : limit ?? rows.length).map((entry) => {
          const authored = !entry.sample && actor?.id === entry.authorId;
          const canReport = reportSection && reporter && (entry.sample || entry.authorId !== reporter.id);
          return (
            <article className="home-entry home-guest" key={entry.id} id={reportSection ? guestEntryAnchor(entry.id) : undefined}
              tabIndex={reportSection ? -1 : undefined}>
              <img src={demoPortrait(entry.authorId)} alt="" width="48" height="48" loading="lazy" />
              <div>
                <header><strong>{entry.name}</strong><time dateTime={entry.date}>{entry.sample ? entry.date : formattedDate.format(new Date(entry.date))}</time></header>
                <p>{entry.text}</p>
                {entry.sample && <small className="home-muted">예시 방명록</small>}
              </div>
              {(canReport || (!entry.sample && actor && (authored || isOwner))) && <div className="guestbook-actions">
                {authored && <button className="button button-text" type="button" onClick={() => { setDraft(entry.text); setEditing(entry.id); }}>수정</button>}
                {!entry.sample && actor && (authored || isOwner) && <button className="button button-text" type="button" onClick={() => setDeleting(entry)}>삭제</button>}
                {canReport && <button className="button button-text" type="button" onClick={() => setReporting(entry)}
                  aria-label={`${entry.name} 님의 방명록 신고`}>신고</button>}
              </div>}
            </article>
          );
        })}
      </div>
      {reporting && <ReportForm nickname={reporter.nickname} origin={{ homeId: home.id, section: reportSection,
        entryId: reporting.id, description: `${home.title} · ${reporting.name} 님의 방명록`, title: `${reporting.name} 님의 방명록` }}
        onClose={() => setReporting(null)} onSubmit={(report) => {
          setReporting(null);
          setReportNotice(`신고를 접수했어요. 접수 번호 ${report.id}`);
        }} />}
      {deleting && <Dialog title="방명록 삭제" onClose={() => setDeleting(null)}>
        <p className="dialog-message">이 방명록을 삭제할까요?</p>
        <div className="guestbook-actions">
          <button className="button button-outline" type="button" onClick={() => setDeleting(null)}>취소</button>
          <button className="button button-dark" type="button" onClick={remove}>삭제하기</button>
        </div>
      </Dialog>}
    </section>
  );
}
