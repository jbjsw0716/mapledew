import { useId, useRef, useState } from 'react';
import { PreviewTrackButton, TrackInfo, useTrackPreview } from './TrackInfo';
import { Pagination } from '../../../shared/ui/Pagination';
import { chartPeriods, trackCharts } from '../model/trackChart';

const pageSize = 10;

function TrackList({ tracks, offset = 0 }) {
  const preview = useTrackPreview(tracks[0]?.id);
  return (
    <>
    <ol className="compact-list track-chart-list" aria-label="인기 음악 예시 순위" start={offset + 1}>
      {tracks.map((track, index) => (
        <li key={track.id} className="compact-row">
          <span className="compact-rank" aria-hidden="true">{offset + index + 1}</span>
          <TrackInfo track={track} />
          <PreviewTrackButton track={track} preview={preview} />
        </li>
      ))}
    </ol>
    {preview.error && <p className="preview-error" role="status">예시 음원을 재생할 수 없어요.</p>}
    </>
  );
}

export function TrackRanking({ limit }) {
  const [periodIndex, setPeriodIndex] = useState(0);
  const [page, setPage] = useState(0);
  const id = useId();
  const tabs = useRef([]);

  if (limit) return <TrackList tracks={trackCharts.day.slice(0, limit)} />;

  const period = chartPeriods[periodIndex];
  const tracks = trackCharts[period.id];
  const offset = page * pageSize;

  function selectPeriod(index) {
    setPeriodIndex(index);
    if (index !== periodIndex) setPage(0);
  }

  function navigateTabs(event) {
    const last = chartPeriods.length - 1;
    const targets = {
      ArrowLeft: periodIndex === 0 ? last : periodIndex - 1,
      ArrowRight: periodIndex === last ? 0 : periodIndex + 1,
      Home: 0,
      End: last,
    };
    const target = targets[event.key];
    if (typeof target !== 'number') return;
    event.preventDefault();
    selectPeriod(target);
    tabs.current[target]?.focus();
  }

  return (
    <>
      <div className="chart-tabs" role="tablist" aria-label="인기 음악 집계 기간" onKeyDown={navigateTabs}>
        {chartPeriods.map((item, index) => (
          <button key={item.id} ref={(node) => { tabs.current[index] = node; }} id={`${id}-${item.id}`}
            type="button" role="tab" aria-selected={periodIndex === index} tabIndex={periodIndex === index ? 0 : -1}
            aria-controls={`${id}-panel`} onClick={() => selectPeriod(index)}>{item.label}</button>
        ))}
      </div>
      <div id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${period.id}`} tabIndex={0}>
        <p className="chart-caption">{period.label} · 상위 30곡</p>
        <TrackList key={period.id + page} tracks={tracks.slice(offset, offset + pageSize)} offset={offset} />
        <Pagination page={page} count={Math.ceil(tracks.length / pageSize)} onChange={setPage} label="인기 음악 순위 페이지" />
      </div>
    </>
  );
}
