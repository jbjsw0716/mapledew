import { HomeChat, HomeWave } from './HomeConnections';
import { HomeGame } from './HomeGame';
import { HomeAlbum, HomeDiary, HomeGuestbook } from './HomeJournal';
import { HomePlaylist } from './HomePlaylist';
import { HomeProfileSettings } from './HomeProfileSettings';
import { HomeOverview } from './HomeOverview';

// 선택한 메뉴에 해당하는 공통 미니홈피 화면을 표시한다.
export function MiniHomeContent({ activeTab, home, track, stats, settings, onUpdate, onNavigate, isCompact, canEdit, guestbook, skinAccess, chatHomeId, unreadChats }) {
  switch (activeTab) {
    case 'profile':
      return <HomeProfileSettings home={home} stats={stats} settings={settings} onUpdate={onUpdate} canEdit={canEdit} skinAccess={skinAccess} />;
    case 'diary':
      return <HomeDiary home={home} isCompact={isCompact} />;
    case 'photo':
      return <HomeAlbum isCompact={isCompact} />;
    case 'guest':
      return <HomeGuestbook home={home} onUpdate={onUpdate} {...guestbook} />;
    case 'jukebox':
      return <HomePlaylist track={track} settings={settings} onUpdate={onUpdate} canEdit={canEdit} isCompact={isCompact} />;
    case 'game':
      return <HomeGame isCompact={isCompact} />;
    case 'chat':
      return <HomeChat canEdit={canEdit} isCompact={isCompact} chatHomeId={chatHomeId} unreadChats={unreadChats} />;
    case 'wave':
      return <HomeWave home={home} isCompact={isCompact} />;
    default:
      return <HomeOverview home={home} settings={settings} onUpdate={onUpdate} onNavigate={onNavigate} canEdit={canEdit} isCompact={isCompact} />;
  }
}
