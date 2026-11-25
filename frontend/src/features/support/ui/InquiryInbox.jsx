import { useEffect, useId, useState } from 'react';
import { BoardDate, BoardDialog } from '../../../shared/ui/BoardDialog';
import { Icon } from '../../../shared/ui/Icon';
import { inquiryStorageKey, listDemoInquiries, replyToDemoInquiry } from '../model/demoInquiries';

function InquiryDetail({ item, isAdmin, onClose, onReply }) {
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  function reply(event) {
    event.preventDefault();
    try {
      onReply(replyToDemoInquiry(item.id, body));
      setBody('');
      setError('');
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <BoardDialog label="1:1 문의 상세" title={item.title} postId={item.id} onClose={onClose}
      badge={<span className="board-category">{item.reply ? '답변 완료' : '답변 대기'}</span>}
      meta={[[ '문의 유형', item.category ], [ '작성일', <BoardDate value={item.date} /> ], ...(isAdmin ? [['작성자', item.owner]] : [])]}
      footer={<section className="board-thread" aria-label="운영팀 답변">
        <h4>운영팀 답변</h4>
        {item.reply ? (
          <>
            <p className="board-note"><BoardDate value={item.reply.date} /></p>
            <p className="inquiry-reply">{item.reply.body}</p>
          </>
        ) : isAdmin ? (
          <form className="board-form" onSubmit={reply}>
            <label>답변 내용<textarea required maxLength={2000} value={body} onChange={(event) => setBody(event.target.value)} /></label>
            {error && <p className="board-error" role="alert">{error}</p>}
            <button className="button button-dark" type="submit">답변 저장</button>
          </form>
        ) : <p className="board-note">등록된 답변이 없어요. 답변이 등록되면 이곳에서 확인할 수 있어요.</p>}
      </section>}>
      <p>{item.body}</p>
    </BoardDialog>
  );
}

export function InquiryInbox({ role }) {
  const isAdmin = role === 'admin';
  const [items, setItems] = useState(() => listDemoInquiries({ adminView: isAdmin }));
  const [selectedId, setSelectedId] = useState(null);
  const id = useId();
  const selected = items.find((item) => item.id === selectedId);
  const created = !isAdmin && new URLSearchParams(window.location.search).get('inquiry');
  const justSaved = items.some((item) => item.id === created);

  useEffect(() => {
    function sync(event) {
      if (event.key === inquiryStorageKey) setItems(listDemoInquiries({ adminView: isAdmin }));
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [isAdmin]);

  return (
    <section id={isAdmin ? 'support-inbox' : 'inquiries'} className={`board-archive inquiry-inbox ${isAdmin ? 'service-info-panel' : 'account-card'}`} aria-labelledby={id}>
      <header className="inquiry-heading">
        <div>
          <h2 id={id}>{isAdmin ? '문의 목록' : '내 1:1 문의'}</h2>
          <p className="board-note">{isAdmin ? '이 브라우저에서 작성한 문의를 확인하고 답변을 등록할 수 있어요.' : '내가 작성한 문의와 운영팀 답변을 확인할 수 있어요.'}</p>
        </div>
        {!isAdmin && <a className="button button-outline" href="/help#contact">문의하기</a>}
      </header>
      {justSaved && <p className="board-callout" role="status">문의가 이 브라우저에 저장되었어요.</p>}
      {items.length ? (
        <ul>
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" className="board-list-row inquiry-row" onClick={() => setSelectedId(item.id)}>
                <span className="board-category">{item.reply ? '답변 완료' : '답변 대기'}</span>
                <span className="board-list-copy"><strong>{item.title}</strong><span>{item.category}</span></span>
                <BoardDate value={item.date} /><Icon name="right" size={17} />
              </button>
            </li>
          ))}
        </ul>
      ) : <p className="board-note">등록된 1:1 문의가 없어요.</p>}
      {selected && <InquiryDetail key={selected.id} item={selected} isAdmin={isAdmin} onClose={() => setSelectedId(null)}
        onReply={(updated) => setItems((current) => current.map((item) => item.id === updated.id ? updated : item))} />}
    </section>
  );
}
