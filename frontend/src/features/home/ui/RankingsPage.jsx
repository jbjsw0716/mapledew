import { TrackRanking } from '../../jukebox/ui/TrackRanking';
import { HomeRanking } from './HomeRanking';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';

// 홈피와 음악의 전체 예시 순위를 각각 독립 페이지에서 보여준다.
export function RankingsPage({ type, title }) {
  const isHomeRanking = type === 'rank-homes';

  return (
    <section className="service-info ranking-page container">
      <OfficialBanner className="service-info-heading" title={title} eyebrow="인기 · 예시 순위"
        art={isHomeRanking ? 'home-rank' : 'music-rank'} icon={isHomeRanking ? 'house' : 'music'}
        description={isHomeRanking ? '분류별 상위 30개 미니홈피를 볼 수 있어요. 좌우로 끌어 다음 순위를 확인하세요.' : '미니홈피 배경음악 사용 순위예요. 곡 길이는 예시이며, 미리듣기는 7초예요.'} />
      {isHomeRanking ? <HomeRanking /> : <TrackRanking />}
      {!isHomeRanking && <a className="button button-outline ranking-link" href="/jukebox">주크박스 바로가기</a>}
    </section>
  );
}
