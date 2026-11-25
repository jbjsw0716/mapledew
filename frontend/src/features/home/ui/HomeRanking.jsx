import { useState } from 'react';
import { demoVisitStats } from '../../minihome/model/demoHomes';
import { demoPortrait } from '../../minihome/model/homeDemoContent';
import { homePath } from '../../minihome/model/homeRoutes';
import { homeRankings } from '../model/homeRankings';
import { Icon } from '../../../shared/ui/Icon';
import { useDragPages } from '../../../shared/ui/useDragPages';

const number = new Intl.NumberFormat('ko-KR');
const pageSize = 6;

function visitorLabels(home) {
  const visits = demoVisitStats(home.id);
  return {
    total: `전체 방문 ${number.format(visits.total)}명`,
    today: `오늘 방문 ${number.format(visits.today)}명`,
  };
}

export function FeaturedHomes() {
  return (
    <ul className="compact-list home-ranking" aria-label="분류별 1위 미니홈피">
      {homeRankings.map(({ id, label, icon, cover, homes: [home] }) => {
        const visits = visitorLabels(home);
        const detail = { popular: visits.total, rising: visits.today, recommended: home.description }[id];
        return (
          <li key={id}>
            <a className="compact-row" href={homePath(home.id)}>
              <img src={`/media/home-cover-${cover}.webp`} alt="" width="68" height="68" />
              <span className="compact-copy">
                <span className="home-rank-heading">
                  <strong>{home.title}</strong>
                  <span className={`home-rank-badge home-rank-badge-${id}`}><Icon name={icon} size={13} />{label}</span>
                </span>
                <span className="home-rank-description">{detail}</span>
              </span>
              <Icon name="diagonal" size={15} />
            </a>
          </li>
        );
      })}
    </ul>
  );
}

function RankingCarousel({ ranking }) {
  const { homes, label } = ranking;
  const pageCount = Math.ceil(homes.length / pageSize);
  const { page, move, track, viewportProps } = useDragPages(pageCount);

  return (
    <section className="ranking-carousel" aria-label={`${label} 미니홈피 순위 페이지`}>
      <div className="wave-viewport" {...viewportProps}>
        <div className="wave-track" ref={track} style={{ '--wave-page': page }}>
          {Array.from({ length: pageCount }, (_, index) => {
            const offset = index * pageSize;
            return (
              <ol className="home-rank-cards" key={index} start={offset + 1} inert={index !== page} aria-label={`${label} 예시 순위`}>
                {homes.slice(offset, offset + pageSize).map((home, localIndex) => {
                  const { today, total } = visitorLabels(home);
                  return (
                    <li key={home.id}>
                      <a className="home-rank-card" href={homePath(home.id)}>
                        <img src={demoPortrait(home.id)} alt="" width="68" height="68" draggable={false} />
                        <span className="compact-rank" aria-hidden="true">{offset + localIndex + 1}</span>
                        <span className="compact-copy">
                          <strong>{home.title}</strong>
                          <span>{ranking.id === 'rising' ? `${today} · ${total}` : `${total} · ${today}`}</span>
                        </span>
                        <Icon name="diagonal" size={15} />
                      </a>
                    </li>
                  );
                })}
              </ol>
            );
          })}
        </div>
      </div>
      <div className="ranking-carousel-controls">
        <button type="button" className="icon-button" aria-label="이전 순위" disabled={page === 0} onClick={() => move(-1)}><Icon name="left" /></button>
        <span role="status">{page * pageSize + 1}–{Math.min((page + 1) * pageSize, homes.length)}위 / {homes.length}위</span>
        <button type="button" className="icon-button" aria-label="다음 순위" disabled={page === pageCount - 1} onClick={() => move(1)}><Icon name="right" /></button>
      </div>
    </section>
  );
}

export function HomeRanking() {
  const [ranking, setRanking] = useState(homeRankings[0]);
  return (
    <>
      <div className="chart-tabs" role="group" aria-label="미니홈피 순위 기준">
        {homeRankings.map((item) => (
          <button key={item.id} type="button" aria-pressed={item === ranking} onClick={() => setRanking(item)}>
            {item.label}
          </button>
        ))}
      </div>
      <p className="chart-caption">{ranking.description}</p>
      <RankingCarousel key={ranking.id} ranking={ranking} />
    </>
  );
}
