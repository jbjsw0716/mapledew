import { homePath } from '../../minihome/model/homeRoutes';
import { mostVisitedHome } from '../model/homeRankings';
import { Hero } from './Hero';
import { HomeHighlights } from './HomeHighlights';
import { Icon } from '../../../shared/ui/Icon';
import { Sticker } from '../../../shared/ui/Sticker';
import { MapleMark } from '../../../shared/ui/Brand';

function Shortcut({ name, title, description, href, onClick, feature = false }) {
  const Tag = href ? 'a' : 'button';
  return (
    <Tag className="scrapbook-tile" {...(href ? { href } : { type: 'button', onClick })}>
      <Sticker name={name} size={64} className="home-sticker" />
      <span className="home-tile-label">
        <strong><span>{title}</span>{!feature && <Icon name="right" size={15} />}</strong>
        <span>{description}</span>
      </span>
    </Tag>
  );
}

// 서비스 소개와 기사·순위를 메인 화면으로 묶는다.
export function HomePage({ articles, isMember, onStartHome, onInstall, onTour, onSearch, onBrowse }) {
  return (
    <div className="homepage">
      <Hero home={mostVisitedHome} isMember={isMember} onStartHome={onStartHome} onInstall={onInstall} onTour={onTour} onBrowse={onBrowse} />
      <nav className="container home-shortcuts" aria-label="홈페이지 바로가기">
        <Shortcut name="star" title="오늘의 인기 미니홈피" description="인기·급상승·추천 홈피 둘러보기" href="/rankings/homes" />
        <Shortcut name="music" title="오늘의 인기 음악" description="미니홈피에서 많이 쓰는 음악" href="/rankings/music" />
        <Shortcut name="calendar" title="출석 안내" description="출석과 활동으로 이슬 모으기" href="/shop/dew#dew-earning" />
        <Shortcut name="drop" title="이슬 상점" description="활동으로 모은 이슬 사용 안내" href="/shop/dew" />
      </nav>
      <section className="container home-feature-tour" aria-labelledby="home-feature-title">
        <h2 id="home-feature-title"><MapleMark />메이플듀에서 할 수 있는 것</h2>
        <div className="home-tile-grid">
          <Shortcut name="palette" title="꾸미기" description="스킨과 소품으로 나만의 작은 방을 꾸며요." onClick={onTour} feature />
          <Shortcut name="friends" title="일촌 방문" description="친구의 미니홈피에서 일상을 구경해요." onClick={onSearch} feature />
          <Shortcut name="letter" title="방명록" description="미니홈피에 남겨진 인사를 둘러보세요." href={homePath(mostVisitedHome.id, 'guest')} feature />
          <Shortcut name="camera" title="사진첩과 다이어리" description="사진으로 남긴 일상의 순간을 구경해요." href={homePath(mostVisitedHome.id, 'photo')} feature />
        </div>
      </section>
      <HomeHighlights articles={articles} />
    </div>
  );
}
