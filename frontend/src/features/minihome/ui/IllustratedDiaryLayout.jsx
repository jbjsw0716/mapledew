import { Icon } from '../../../shared/ui/Icon';
import { homePath } from '../model/homeRoutes';
import { albumPhotos, diarySamples } from '../model/homeDemoContent';
import { HomeGuestbook } from './HomeJournal';
import { HomeNotes } from './HomeOverview';
import { HomeRoom } from './HomeRoom';
import { HomeSidebar, HomeSideRail } from './HomeSidebar';
import './illustrated-diary.css';

const counts = [
  ['diary', '다이어리', diarySamples.length],
  ['photo', '사진첩', albumPhotos.length],
];

export function IllustratedDiaryLayout({ home, section, stats, settings, onUpdate, canEdit, skin, track, headerAction, details, guestbook, children }) {
  const isHome = section.id === 'home';

  return (
    <div className="diary-book">
      <header className="diary-cover-heading">
        <h1 id="minihome-title">{home.title} <Icon name="heart" size={18} /></h1>
        {headerAction}
        {details}
      </header>

      <div className="diary-leaf diary-profile">
        <HomeSidebar home={home} stats={stats} settings={settings} canEdit={canEdit} onUpdate={onUpdate} />
        <ul className="diary-profile-counts">
          {counts.map(([id, label, count]) => (
            <li key={id}><a href={homePath(home.id, id)}>
              <Icon name={id} size={16} /> {label}<span>{count}</span>
            </a></li>
          ))}
        </ul>
        <a className="diary-profile-link" href={homePath(home.id, 'profile')}>
          <Icon name="profile" size={16} />{canEdit ? '프로필 수정' : '프로필 보기'}
        </a>
        <HomeSideRail home={home} skin={skin} track={track} />
      </div>

      <article className="diary-leaf diary-main" aria-label={section.label}>
        <div className="diary-rings" aria-hidden="true"><span /><span /><span /><span /></div>
        {isHome ? (
          <div className="diary-sections">
            <div className="diary-welcome">
              <p lang="en">Welcome to<br />my mini homepage <Icon name="heart" size={18} /></p>
              <img src="/media/reference-room-day.webp" alt="" width="822" height="550" />
            </div>
            <HomeNotes settings={settings} onUpdate={onUpdate} canEdit={canEdit} />
            <HomeGuestbook {...guestbook} home={home} onUpdate={onUpdate} />
            <details className="diary-room">
              <summary>미니룸 보기</summary>
              <HomeRoom room={settings.roomLayout} />
            </details>
          </div>
        ) : children}
      </article>
    </div>
  );
}
