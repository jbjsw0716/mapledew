import { FeaturedHomes } from './HomeRanking';
import { TrackRanking } from '../../jukebox/ui/TrackRanking';
import { Icon } from '../../../shared/ui/Icon';
import { MapleMark } from '../../../shared/ui/Brand';
import { Sticker } from '../../../shared/ui/Sticker';
import { getCampaigns } from '../../plaza/model/campaignSamples';

const campaignGroups = [['promotions', '프로모션'], ['events', '이벤트']];

function ActiveCampaigns() {
  return (
    <div className="active-campaigns">
        <div className="active-campaign-grid">
          {campaignGroups.map(([id, title]) => {
            const active = getCampaigns(`plaza-${id}`).filter((item) => item.status === 'active').slice(0, 2);
            return (
              <div className={`active-campaign-group home-campaign-${id}`} key={id}>
                <div className="highlights-panel-title">
                  <h3><Sticker name={id === 'promotions' ? 'gift' : 'party'} size={27} />{title}</h3>
                  <a href={`/plaza/${id}`}>전체 보기 <Icon name="diagonal" size={12} /></a>
                </div>
                <ul className="compact-list">
                  {active.map((item) => (
                    <li key={item.id}>
                      <a className="compact-row" href={`/plaza/${id}?campaign=${item.id}`}>
                        <span className="compact-copy">
                          <strong>{item.title}</strong>
                          <span>{item.reward} · <time dateTime={item.end}>{item.end.slice(5).replace('-', '.')}까지</time></span>
                        </span>
                        <Icon name="diagonal" size={14} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
    </div>
  );
}

// 현재 서비스의 순위와 소식을 카드로 요약한다.
export function HomeHighlights({ articles }) {
  return (
    <div className="home-highlights container">
      <section className="home-feature" id="popular-homes" aria-labelledby="popular-homes-title">
        <div className="highlights-heading">
          <h2 id="popular-homes-title"><MapleMark />지금 인기 있는 미니홈피</h2>
          <a className="section-shortcut" href="/rankings/homes">전체 순위 <Icon name="right" size={15} /></a>
        </div>
        <FeaturedHomes />
      </section>
      <section className="home-feature" id="highlights" aria-labelledby="stories-title">
        <div className="highlights-heading">
          <h2 id="stories-title"><MapleMark />오늘의 소식 <span className="sample-label">예시 소식</span></h2>
          <a className="section-shortcut" href="/stories">MapleDew 이야기 <Icon name="right" size={15} /></a>
        </div>
        <ul className="home-story-cards">
          {articles.slice(0, 3).map((article, index) => (
            <li key={article.id}>
              <a className="scrapbook-tile home-story-card" href={`/stories/${article.id}`}>
                <Sticker name={['megaphone', 'house', 'tag'][index]} className="home-story-icon" size={49} />
                <span className="home-tile-label">
                  <strong>[{article.category}] {article.title}</strong>
                  <time className="story-date" dateTime={article.date}>{article.date.replaceAll('-', '.')}</time>
                  <span>{article.summary}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      <div className="home-feature home-updates">
        <section className="home-update-panel" aria-labelledby="campaigns-title">
          <h2 id="campaigns-title"><Sticker name="heart" size={27} />진행 중인 프로모션·이벤트</h2>
          <ActiveCampaigns />
        </section>
        <section className="home-update-panel" id="popular-music" aria-labelledby="popular-music-title">
          <header className="home-update-heading">
            <h2 id="popular-music-title"><Sticker name="music" size={27} />인기 음악</h2>
            <div className="section-shortcuts">
              <a className="section-shortcut" href="/rankings/music">전체 순위 <Icon name="right" size={15} /></a>
              <a className="section-shortcut" href="/jukebox">주크박스 <Icon name="right" size={15} /></a>
            </div>
          </header>
          <TrackRanking limit={3} />
        </section>
      </div>
    </div>
  );
}
