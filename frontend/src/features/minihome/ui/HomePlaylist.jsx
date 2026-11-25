import { useState } from 'react';
import { Pagination } from '../../../shared/ui/Pagination';
import { JukeboxPlayer } from '../../jukebox/ui/JukeboxPlayer';
import { demoTracks } from '../../jukebox/model/demoTracks';
import { samplePlaylist } from '../model/homeDemoContent';

// 현재 곡, 등록할 수 있는 예시 곡과 페이지 목록을 제공한다.
export function HomePlaylist({ track, canEdit, isCompact, settings, onUpdate }) {
  const queue = [...new Set([track?.id, ...samplePlaylist.map((item) => item.id), ...settings.playlistIds].filter(Boolean))]
    .map((id) => demoTracks.find((item) => item.id === id)).filter(Boolean);
  const [page, setPage] = useState(0);
  const [currentId, setCurrentId] = useState(queue[0].id);
  const [candidate, setCandidate] = useState('');
  const [notice, setNotice] = useState('');
  const available = demoTracks.filter((item) => !queue.includes(item));
  const current = queue.find((item) => item.id === currentId) ?? queue[0];

  // 신규 곡을 중복 없이 등록하고 마지막 페이지를 연다.
  function add(event) {
    event.preventDefault();
    const next = available.find((item) => item.id === candidate);
    if (!next) return;
    if (onUpdate((state) => ({ ...state, playlistIds: [...new Set([...state.playlistIds, next.id])] }))) {
      setPage(Math.floor(queue.length / 3));
      setCandidate('');
      setNotice(`‘${next.title}’을 재생목록에 추가했어요.`);
    }
  }

  return (
    <>
      <h2 className="preview-section-title">주크박스 <span className="sample-label">예시 음원</span></h2>
      <JukeboxPlayer track={isCompact ? { ...current, source: undefined } : current} />
      <ol className="home-track-list" start={page * 3 + 1}>
        {queue.slice(page * 3, page * 3 + 3).map((item) => (
          <li key={item.id}>
            <button type="button" disabled={isCompact} aria-pressed={current.id === item.id} onClick={() => setCurrentId(item.id)}>
              <strong>{item.title}</strong><span>{item.artist} · {item.genre}</span>
            </button>
          </li>
        ))}
      </ol>
      {!isCompact && <Pagination page={page} count={Math.ceil(queue.length / 3)} onChange={setPage} label="음악 목록 페이지" />}
      {canEdit && <form className="home-inline-form" onSubmit={add}>
        <select aria-label="등록할 예시 곡" value={candidate} onChange={(event) => setCandidate(event.target.value)}>
          <option value="">{available.length ? '등록할 예시 곡 선택' : '등록 가능한 곡이 없어요'}</option>
          {available.map((item) => <option key={item.id} value={item.id}>{item.title}</option>)}
        </select>
        <button type="submit" disabled={!candidate}>음악 등록</button>
      </form>}
      {notice && <p role="status">{notice}</p>}
    </>
  );
}
