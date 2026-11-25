import { Icon } from '../../../shared/ui/Icon';
import { homePath } from '../model/homeRoutes';
import { albumPhotos, diarySamples } from '../model/homeDemoContent';
import { HomeSidebar, HomeSideRail } from './HomeSidebar';
import { HomeAlbum, HomeDiary, HomeGuestbook } from './HomeJournal';
import { HomeNotes } from './HomeOverview';
import { HomeRoom } from './HomeRoom';
import './neon-night.css';

const number = new Intl.NumberFormat('ko-KR');

export function NeonNightLayout({ home, section, stats, settings, onUpdate, canEdit, skin, track, headerAction, details, guestbook, children }) {
  return (
    <div className="neon-grid">
      <div className="neon-main">
        <header className="neon-banner neon-panel">
          <div className="neon-heading">
            <h1 id="minihome-title"><Icon name="home" size={23} />{home.title}</h1>
            <p>TODAY <strong>{number.format(stats.today)}</strong><span aria-hidden="true">│</span>TOTAL <strong>{number.format(stats.total)}</strong></p>
            {headerAction}
          </div>
          {details}
          <div className="neon-city">
            <p><span>Today…</span>{home.description || home.mood}</p>
          </div>
        </header>
        {section.id === 'home' ? (
          <div className="neon-dashboard">
            <div className="neon-stack">
              <div className="neon-panel"><HomeNotes settings={settings} onUpdate={onUpdate} canEdit={canEdit} /></div>
              <div className="neon-panel">
                <HomeGuestbook home={home} entries={guestbook?.entries} reporter={guestbook?.actor} reportSection={guestbook?.reportSection} limit={2} />
                <a className="neon-more" href={homePath(home.id, 'guest')}>방명록 더 보기 <Icon name="right" size={14} /></a>
              </div>
            </div>
            <div className="neon-stack">
              <div className="neon-panel">
                <HomeAlbum isCompact />
                <a className="neon-more" href={homePath(home.id, 'photo')}>사진첩 더 보기 <Icon name="right" size={14} /></a>
              </div>
              <div className="neon-panel">
                <HomeDiary home={home} isCompact />
                <a className="neon-more" href={homePath(home.id, 'diary')}>다이어리 더 보기 <Icon name="right" size={14} /></a>
              </div>
            </div>
            <details className="neon-panel neon-room">
              <summary>미니룸 보기</summary>
              <HomeRoom room={settings.roomLayout} />
            </details>
          </div>
        ) : <article className="neon-panel" aria-label={section.label}>{children}</article>}
      </div>

      <div className="neon-profile neon-panel">
        <HomeSidebar home={home} stats={stats} settings={settings} canEdit={canEdit} onUpdate={onUpdate} showVisits={false} />
        <a className="neon-profile-link" href={homePath(home.id, 'profile')}>
          <Icon name="profile" size={17} />{canEdit ? '프로필 수정' : '프로필 보기'}
        </a>
      </div>

      <aside className="neon-rail" aria-label="홈피 소식과 배경음악">
        <section className="neon-panel neon-activity">
          <h2>홈피 기록</h2>
          <dl>
            <div><dt>오늘 방문</dt><dd>{number.format(stats.today)}명</dd></div>
            <div><dt>사진</dt><dd>{albumPhotos.length}장</dd></div>
            <div><dt>다이어리</dt><dd>{diarySamples.length}편</dd></div>
          </dl>
        </section>
        <section className="neon-panel neon-activity">
          <h2>오늘의 한마디</h2>
          <p>{settings.notes[0] || home.description || home.mood}</p>
        </section>
        <HomeSideRail home={home} skin={skin} track={track} />
      </aside>
    </div>
  );
}
