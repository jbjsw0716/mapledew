import { useState } from 'react';
import { albumPhotos, diarySamples, guestSamples } from '../model/homeDemoContent';
import { homePath, homeSections } from '../model/homeRoutes';
import { HomeRoom } from './HomeRoom';

const news = [
  ['photo', '사진첩', albumPhotos[0].title],
  ['diary', '다이어리', diarySamples[0].title],
  ['guest', '방명록', guestSamples[0].text],
];

// 새 소식, 조립형 미니룸과 한 줄 인사말을 홈에 배치한다.
export function HomeOverview({ home, settings, onUpdate, onNavigate, canEdit, isCompact, showRoom = true }) {
  return (
    <div className="home-overview">
      {!isCompact && <section className="home-news">
        <h2 className="preview-section-title">최근 소식</h2>
        <div className="home-news-grid">
          <ul>{news.map(([id, label, title]) => {
            const text = <><span>{label}</span>{title}</>;
            return <li key={id}>{onNavigate
              ? <button type="button" onClick={() => onNavigate(homeSections.findIndex((item) => item.id === id))}>{text}</button>
              : <a href={homePath(home.id, id)}>{text}</a>}</li>;
          })}</ul>
          <dl><div><dt>다이어리</dt><dd>{diarySamples.length}</dd></div><div><dt>사진첩</dt><dd>{albumPhotos.length}</dd></div><div><dt>방명록</dt><dd>{guestSamples.length}</dd></div></dl>
        </div>
      </section>}
      {showRoom && <section>
        <h2 className="preview-section-title">미니룸</h2>
        <HomeRoom room={settings.roomLayout} />
      </section>}
      {!isCompact && <HomeNotes settings={settings} onUpdate={onUpdate} canEdit={canEdit} />}
    </div>
  );
}

export function HomeNotes({ settings, onUpdate, canEdit }) {
  const [note, setNote] = useState('');

  // 작성한 인사말을 현재 탭의 체험 홈피에 추가한다.
  function submitNote(event) {
    event.preventDefault();
    const message = note.trim();
    if (message && onUpdate((current) => ({ ...current, notes: [message, ...current.notes].slice(0, 5) }))) setNote('');
  }

  return (
      <section className="home-notes">
        <h2 className="preview-section-title">한 줄 인사</h2>
        {canEdit && <form className="home-inline-form" onSubmit={submitNote}>
          <input aria-label="한 줄 인사" placeholder="예시 인사말 남기기" value={note} maxLength={80} onChange={(event) => setNote(event.target.value)} />
          <button type="submit" disabled={!note.trim()}>남기기</button>
        </form>}
        <ul>{settings.notes.map((item, index) => <li key={index}><b>체험 회원</b> {item}</li>)}
          <li><b>달콩</b> 오늘도 들렀다 가요!</li></ul>
      </section>
  );
}
