import { useEffect, useRef, useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import './track-info.css';

function formatDuration(seconds) {
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function TrackInfo({ track, children }) {
  return (
    <>
      <img className="catalog-cover" src={track.cover} alt="" width="46" height="46" />
      <div className="catalog-track-info">
        <strong>{track.title}</strong>
        <p>{track.artist} · {track.genre} · <span aria-label={`곡 길이 ${formatDuration(track.duration)}`}>{formatDuration(track.duration)}</span></p>
        {children}
      </div>
    </>
  );
}

// 한 목록에서 하나의 예시 음원만 재생하며 화면이 바뀌면 중지한다.
export function useTrackPreview(scope) {
  const player = useRef(null);
  const [playing, setPlaying] = useState(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    setPlaying(null);
    setError(false);
    return () => {
      player.current?.pause();
      player.current = null;
    };
  }, [scope]);

  function toggle(track) {
    const wasPlaying = playing === track.id;
    player.current?.pause();
    player.current = null;
    setPlaying(null);
    setError(false);
    if (wasPlaying) return;

    const audio = new Audio(track.sample);
    player.current = audio;
    setPlaying(track.id);
    function finish(failed) {
      if (player.current !== audio) return;
      player.current = null;
      setPlaying(null);
      if (failed) setError(true);
    }
    audio.onended = () => finish(false);
    audio.onerror = () => finish(true);
    audio.play().catch(() => finish(true));
  }

  return { playing, error, toggle };
}

export function PreviewTrackButton({ track, preview }) {
  const active = preview.playing === track.id;
  return (
    <button className="button button-outline track-sample" type="button" onClick={() => preview.toggle(track)}
      aria-label={`${track.title} ${active ? '미리듣기 정지' : '7초 미리듣기'}`}>
      <Icon name={active ? 'pause' : 'play'} size={14} />
      {active ? '정지' : '미리듣기'}
    </button>
  );
}
