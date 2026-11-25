import { useState } from 'react';
import { JukeboxPlayer } from '../../jukebox/ui/JukeboxPlayer';
import { homePath } from '../model/homeRoutes';
import { MiniHomeProfile } from './MiniHomeProfile';

// 방문 수와 레트로 프로필 카드를 보여주고 소유자 편집을 연결한다.
export function HomeSidebar({ home, stats, settings, canEdit, onUpdate, isGuided, showVisits = true }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState('');

  // 소개를 저장하고 편집을 닫는다.
  function saveBio(event) {
    event.preventDefault();
    if (onUpdate((current) => ({ ...current, bio: draft.trim() }))) setEditing(false);
  }

  return (
    <aside className="minihome-profile" aria-label="홈피 프로필" inert={isGuided}>
      {showVisits && <p className="preview-visits">오늘 <b>{stats.today}</b><span>전체 {stats.total.toLocaleString('ko-KR')}</span></p>}
      <div className="home-sidebar-card">
        <div className="home-mood-strip">
          <b>TODAY IS…</b>
          {canEdit ? <select aria-label="오늘의 기분" value={home.mood} onChange={(event) => {
            const mood = event.target.value;
            onUpdate((current) => ({ ...current, mood }));
          }}>{['맑음', '고요', '설렘', '기쁨'].map((mood) => <option key={mood}>{mood}</option>)}</select> : <span>{home.mood}</span>}
        </div>
        <MiniHomeProfile home={home} portrait={settings.portrait} showMood={false} />
        {canEdit && <div className="home-sidebar-edit">
          {editing ? <form onSubmit={saveBio}>
            <textarea aria-label="프로필 소개" value={draft} maxLength={100} onChange={(event) => setDraft(event.target.value)} />
            <button type="submit">저장</button><button type="button" onClick={() => setEditing(false)}>취소</button>
          </form> : <button type="button" onClick={() => { setDraft(home.description); setEditing(true); }}>소개 편집</button>}
        </div>}
      </div>
    </aside>
  );
}

// 메뉴 오른쪽에 서비스 홈, 즐겨찾기, 현재 스킨과 배경음악을 배치한다.
export function HomeSideRail({ home, skin, track, isGuided, isCompact }) {
  const key = `mapledew.favorite.${home.id}`;
  const [favorite, setFavorite] = useState(() => {
    try { return sessionStorage.getItem(key) === 'yes'; } catch { return false; }
  });

  // 현재 탭에서 즐겨찾기를 전환한다.
  function toggleFavorite() {
    const next = !favorite;
    try { sessionStorage.setItem(key, next ? 'yes' : ''); } catch { /* 이번 화면의 선택을 유지한다. */ }
    setFavorite(next);
  }

  return (
    <aside className="home-side-rail" aria-label="미니홈피 바로가기와 배경음악" inert={isGuided || isCompact}>
      {!isCompact && <>
        <a className="home-rail-service" href="/">MapleDew 홈</a>
        <div className="home-rail-card">
          <button type="button" aria-pressed={favorite} onClick={toggleFavorite}>{favorite ? '★ 즐겨찾기 등록됨' : '☆ 즐겨찾기'}</button>
          <a href={homePath(home.id, 'photo')}>사진첩 바로가기</a>
          <div><strong>사용 중인 스킨</strong><span>{skin.label}</span></div>
        </div>
      </>}
      <JukeboxPlayer compact track={track} />
    </aside>
  );
}
