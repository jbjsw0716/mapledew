import { demoHomes, demoVisitStats, rankedDemoHomes } from '../../minihome/model/demoHomes';

// 추천 순위를 만드는 체험 수치다. 공개 카드에는 순서만 전달한다.
const demoFriendTotals = new Map(demoHomes.map((home, index) => [home.id, 8 + ((index * 31 + 19) % 107)]));

export const homeRankings = [
  {
    id: 'popular', label: '인기', icon: 'crown', cover: 'sky', description: '전체 방문자 수가 많은 순서예요.',
    homes: [...demoHomes].sort((a, b) => demoVisitStats(b.id).total - demoVisitStats(a.id).total).slice(0, 30),
  },
  {
    id: 'rising', label: '급상승', icon: 'flame', cover: 'camera', description: '오늘 방문자 수가 많은 순서예요.',
    homes: rankedDemoHomes.slice(0, 30),
  },
  {
    id: 'recommended', label: '추천', icon: 'sparkles', cover: 'rain', description: '일촌이 많은 미니홈피를 추천해요.',
    homes: [...demoHomes].sort((a, b) => demoFriendTotals.get(b.id) - demoFriendTotals.get(a.id)).slice(0, 30),
  },
];

export const mostVisitedHome = homeRankings[0].homes[0];
