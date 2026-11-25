import { useRef, useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';

// 초 단위 재생 위치를 시각과 접근성 라벨에 표시한다.
function timeLabel(seconds) {
  const rounded = Math.floor(seconds);
  return `${Math.floor(rounded / 60)}:${String(rounded % 60).padStart(2, '0')}`;
}

// 작은 오른쪽 패널에서도 재생, 탐색, 음소거를 직접 조작한다.
export function CompactAudio({ track }) {
  const audio = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [muted, setMuted] = useState(false);
  const [duration, setDuration] = useState(0);
  const [position, setPosition] = useState(0);
  const [error, setError] = useState(false);

  // 실제 오디오 상태에 맞춰 재생하거나 멈춘다.
  function toggle() {
    if (audio.current.paused) audio.current.play().catch(() => setError(true));
    else audio.current.pause();
  }

  function updateDuration(event) {
    const seconds = event.currentTarget.duration;
    setDuration(Number.isFinite(seconds) ? seconds : 0);
  }

  return (
    <>
      <audio ref={audio} src={track.source} preload="metadata" onDurationChange={updateDuration}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onPlay={() => { setPlaying(true); setError(false); }} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
        onError={() => setError(true)} />
      <div className="compact-audio-controls">
        <button type="button" aria-label={playing ? '일시정지' : '음악 재생'} onClick={toggle}><Icon name={playing ? 'pause' : 'play'} size={15} /></button>
        <input type="range" aria-label="음악 재생 위치" aria-valuetext={timeLabel(position)} min="0" max={duration || 1} step=".1" value={position}
          disabled={!duration} onChange={(event) => { audio.current.currentTime = event.target.valueAsNumber; setPosition(event.target.valueAsNumber); }} />
        <button type="button" aria-label="음소거" aria-pressed={muted} onClick={() => { audio.current.muted = !muted; setMuted(!muted); }}><Icon name={muted ? 'muted' : 'volume'} size={15} /></button>
      </div>
      <p className="compact-audio-time">{error ? '음원을 재생할 수 없어요.' : `${timeLabel(position)} / ${timeLabel(duration)}`}</p>
    </>
  );
}
