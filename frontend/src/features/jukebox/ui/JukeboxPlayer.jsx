import { CompactAudio } from './CompactAudio';

// 등록한 음원이 있으면 재생하고 비어 있으면 플레이어 틀을 보여준다.
export function JukeboxPlayer({ track, compact = false }) {
  return (
    <div className={compact ? 'jukebox-player jukebox-compact' : 'jukebox-player'}>
      <div className="player-heading">
        <span className="player-cover" aria-hidden="true">♪</span>
        <div>
          <strong>{track?.title ?? '등록된 음악이 없어요'}</strong>
          {!compact && <p>{track && !track.source ? `${track.artist} · 체험 곡은 재생할 수 없어요.` : (track?.artist ?? '음원이 추가되면 이곳에서 재생할 수 있어요.')}</p>}
        </div>
      </div>
      {track?.source && compact ? <CompactAudio key={track.source} track={track} /> : track?.source ? (
        <audio className="player-audio" src={track.source} controls preload="none" aria-label={`${track.title} 재생`} />
      ) : (
        <div className="player-transport">
          <button type="button" disabled aria-label="재생할 음원 없음">▶</button>
          <span className="player-progress" aria-hidden="true" />
          <span>0:00 / 0:00</span>
        </div>
      )}
    </div>
  );
}

