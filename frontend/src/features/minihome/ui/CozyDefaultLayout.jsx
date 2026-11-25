import { Icon } from '../../../shared/ui/Icon';
import { homePath } from '../model/homeRoutes';
import { defaultRoom } from '../model/homeDemoContent';
import { HomeRoom } from './HomeRoom';
import { HomeSidebar, HomeSideRail } from './HomeSidebar';
import { HomeGuestbook } from './HomeJournal';
import { HomeOverview } from './HomeOverview';
import './cozy-default.css';

const number = new Intl.NumberFormat('ko-KR');

function CozyRoom({ room, canEdit, homeId }) {
  const isDefault = room.palette === defaultRoom.palette &&
    room.slots.length === defaultRoom.slots.length &&
    room.slots.every((item, index) => item === defaultRoom.slots[index]);

  return (
    <figure className="cozy-room">
      {isDefault
        ? <img src="/media/cozy-default-room.webp" width="1200" height="340" alt="햇살이 드는 창과 체크무늬 침대, 고양이, 오래된 컴퓨터가 있는 픽셀아트 방" />
        : <HomeRoom room={room} />}
      {canEdit && <a href={`${homePath(homeId, 'profile')}#cozy-room-settings`}>미니룸 꾸미기</a>}
    </figure>
  );
}

// 기본 스킨의 배치만 관리하고 설정과 콘텐츠는 공통 기능에서 받는다.
export function CozyDefaultLayout({ home, section, stats, settings, onUpdate, canEdit, skin, track, headerAction, details, guestbook, children }) {
  const isHome = section.id === 'home';

  return (
    <div className="cozy-grid">
      <div className="cozy-main">
        <header className="cozy-cover">
          <div className="cozy-cover-heading">
            <h1 id="minihome-title"><Icon name="home" size={27} />{home.title}</h1>
            <div className="cozy-cover-meta">
              <dl className="cozy-visit-counts">
                <div><dt>Today</dt><dd>{number.format(stats.today)}</dd></div>
                <div><dt>Total</dt><dd>{number.format(stats.total)}</dd></div>
              </dl>
              {headerAction}
            </div>
          </div>
          {details}
          <CozyRoom room={settings.roomLayout} canEdit={canEdit} homeId={home.id} />
        </header>
        <article className="cozy-content" aria-label={isHome ? '방명록' : section.label}>
          {isHome ? <HomeGuestbook {...guestbook} home={home} onUpdate={onUpdate} /> : children}
        </article>
        {isHome && <div className="cozy-content"><HomeOverview home={home} settings={settings} onUpdate={onUpdate} canEdit={canEdit} showRoom={false} /></div>}
      </div>

      <div className="cozy-profile-column">
        <HomeSidebar home={home} settings={settings} canEdit={canEdit} onUpdate={onUpdate} showVisits={false} />
        <section className="cozy-profile-summary" aria-label="방문 통계">
          <h2><Icon name="home" size={17} /> 방문 기록</h2>
          <dl>
            <div><dt>오늘 방문</dt><dd>{number.format(stats.today)}명</dd></div>
            <div><dt>전체 방문</dt><dd>{number.format(stats.total)}명</dd></div>
          </dl>
        </section>
        <a className="cozy-profile-link" href={homePath(home.id, 'profile')}>
          <Icon name="profile" size={17} />{canEdit ? '프로필 수정' : '프로필 보기'}
        </a>
        <HomeSideRail home={home} skin={skin} track={track} />
      </div>

    </div>
  );
}
