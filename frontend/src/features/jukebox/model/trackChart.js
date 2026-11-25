import { demoTracks } from './demoTracks';

export const chartPeriods = [
  { id: 'day', label: '오늘' },
  { id: 'week', label: '최근 7일' },
  { id: 'month', label: '최근 30일' },
];

// 각 기간에 곡을 배경음악으로 설정한 예시 미니홈피 수를 집계한다.
const countsByTrack = demoTracks.map((track, index) => {
  const day = track.homeCount;
  const week = day * 3 + (index * 143) % 310;
  const month = week * 3 + (index * 329) % 1040;
  return { track, counts: { day, week, month } };
});

export const trackCharts = Object.fromEntries(chartPeriods.map(({ id }) => [
  id,
  countsByTrack.map(({ track, counts }) => ({ ...track, count: counts[id] }))
    .sort((first, second) => second.count - first.count)
    .slice(0, 30),
]));
