import { useEffect, useRef, useState } from 'react';
import { popularDemoHomes, recommendedDemoHomes } from '../model/demoHomes';
import { useDragPages } from '../../../shared/ui/useDragPages';
import { homePath } from '../model/homeRoutes';
import { demoPortrait } from '../model/homeDemoContent';
import { demoConversations as conversations, markChatRead } from '../model/demoChat';

// 카드 묶음을 버튼이나 가로 드래그로 한 페이지씩 넘긴다.
function WaveRow({ title, homes, readOnly }) {
  const pageCount = Math.ceil(homes.length / 2);
  const { page, move, track, viewportProps } = useDragPages(pageCount, readOnly);

  if (!pageCount) return null;
  return (
    <section className="wave-row">
      <header><h3>{title}</h3>{!readOnly && <div className="wave-controls">
        <button type="button" aria-label={`${title} 이전`} disabled={page === 0} onClick={() => move(-1)}>‹</button>
        <span role="status">{page + 1} / {pageCount}</span>
        <button type="button" aria-label={`${title} 다음`} disabled={page === pageCount - 1} onClick={() => move(1)}>›</button>
      </div>}</header>
      <div className="wave-viewport" {...viewportProps}>
        <div className="wave-track" ref={track} style={{ '--wave-page': page }}>
          {Array.from({ length: readOnly ? 1 : pageCount }, (_, index) => (
            <div className="wave-cards" key={index} inert={index !== page}>
              {homes.slice(index * 2, index * 2 + 2).map((home) => {
                const card = <><img src={demoPortrait(home.id)} alt="" width="48" height="48" draggable={false} loading={index > 1 ? 'lazy' : undefined} /><div><strong>{home.nickname}</strong><p>{home.description}</p></div></>;
                return readOnly ? <div className="wave-card" key={home.id}>{card}</div>
                  : <a className="wave-card" href={homePath(home.id)} key={home.id}>{card}</a>;
              })}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// 인기 일촌과 추천 일촌을 각각 고정된 두 카드로 보여준다.
export function HomeWave({ home, isCompact }) {
  const popular = popularDemoHomes.filter((item) => item.id !== home.id);
  const recommended = recommendedDemoHomes.filter((item) => item.id !== home.id);
  return (
    <>
      <h2 className="preview-section-title">파도타기</h2>
      <WaveRow title="인기 일촌" homes={popular} readOnly={isCompact} />
      <WaveRow title="추천 일촌" homes={recommended} readOnly={isCompact} />
    </>
  );
}

// 1:1·그룹 대화와 로컬 메시지 작성 체험을 표시한다.
export function HomeChat({ canEdit, isCompact, chatHomeId, unreadChats }) {
  const [activeId, setActiveId] = useState(conversations[0].id);
  const [draft, setDraft] = useState('');
  const [sent, setSent] = useState({});
  const messageList = useRef(null);
  const active = conversations.find((item) => item.id === activeId);
  const messages = [...active.messages, ...(sent[activeId] ?? [])];

  // 채팅 목록에서 새 메시지가 보이게 대화 영역만 스크롤한다.
  useEffect(() => {
    const list = messageList.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [activeId, messages.length]);

  useEffect(() => {
    markChatRead(chatHomeId, activeId);
  }, [activeId, chatHomeId]);

  // 예시 대화에 현재 화면에서 작성한 메시지를 추가한다.
  function send(event) {
    event.preventDefault();
    if (!draft.trim()) return;
    const text = draft.trim();
    setSent((current) => ({ ...current, [activeId]: [...(current[activeId] ?? []), { text, sender: '나' }] }));
    setDraft('');
  }

  return (
    <>
      <h2 className="preview-section-title">채팅 <span className="sample-label">예시 대화</span></h2>
      <div className="home-inbox">
        <aside aria-label="대화 목록">
          {conversations.map((item) => (
            <button type="button" disabled={isCompact} aria-pressed={item.id === activeId} key={item.id}
              onClick={() => { setActiveId(item.id); setDraft(''); }}>
              {item.kind === '1:1' ? <img src={demoPortrait(item.id)} alt="" /> : <span className="chat-group-avatar" aria-hidden="true">모임</span>}
              <span><strong>{item.label}{unreadChats?.includes(item.id) && <span className="home-chat-new-dot" role="img" aria-label="읽지 않은 채팅" />}</strong>
                <small>{item.kind} · {item.preview}</small></span>
            </button>
          ))}
        </aside>
        <section className="home-conversation" aria-label={active.label}>
          <header><strong>{active.label}</strong> <span>{active.kind}</span></header>
          <ol className="home-messages" aria-live="polite" ref={messageList}>{messages.map((message, index) => (
            <li className={message.sender === '나' ? 'own-message' : undefined} key={index}><span>{message.sender}</span><p>{message.text}</p></li>
          ))}</ol>
          {canEdit && <form onSubmit={send}>
            <input aria-label="체험 메시지" placeholder="체험 메시지 입력" value={draft} maxLength={200} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit" disabled={!draft.trim()}>추가</button>
          </form>}
        </section>
      </div>
    </>
  );
}
