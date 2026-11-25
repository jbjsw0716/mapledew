import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import { homePath, homeSections } from '../model/homeRoutes';
import { MiniHomeContent } from './MiniHomeContent';
import { CozyDefaultLayout } from './CozyDefaultLayout';
import { NeonNightLayout } from './NeonNightLayout';
import { IllustratedDiaryLayout } from './IllustratedDiaryLayout';
import { HomeSidebar, HomeSideRail } from './HomeSidebar';
import { demoVisitStats, memberDemoHome } from '../model/demoHomes';
import { defaultSkinId, readHomeSettings, resolveHomeSkin, samplePlaylist, saveHomeSettings } from '../model/homeDemoContent';
import { activeRental, getDemoActiveSkin, readDemoWallet, selectDemoSkin } from '../../shop/model/demoWallet';
import { subscribeToChatReads, unreadChatIds } from '../model/demoChat';
import { HomeHeader } from './HomeHeader';
import { HomeSkinNavigation } from './HomeSkinNavigation';
import './minihome-page.css';
import './minihome-features.css';
import './home-navigation.css';

const pageLayouts = {
  [defaultSkinId]: CozyDefaultLayout,
  'neon-night': NeonNightLayout,
  'illustrated-diary': IllustratedDiaryLayout,
};

// 모든 미니홈피의 제목, 프로필, 메뉴와 콘텐츠 영역을 구성한다.
export function MiniHomeWindow({ home, section, track, view = 'page', headerOptions, headerAction, details, onNavigate, sectionRefs, guide, actor }) {
  const isPreview = view === 'preview';
  const isPage = view === 'page';
  const isOwnPage = isPage && home.id === actor?.id;
  const Title = isPage ? 'h1' : 'h2';
  const [settings, setSettings] = useState(() => readHomeSettings(home.id));
  const currentSettings = useRef(settings);
  const [storageError, setStorageError] = useState('');
  const [skinWallet, setSkinWallet] = useState(() => isOwnPage ? readDemoWallet() : null);
  const [skinTime, setSkinTime] = useState(Date.now);
  const unreadChatSnapshot = useSyncExternalStore(subscribeToChatReads, () => unreadChatIds(isPage ? actor?.id : null));
  const canEdit = isPage ? isOwnPage : !isPreview && !guide && home.id === memberDemoHome.id;
  const playingTrack = track ?? samplePlaylist[0];
  const stats = demoVisitStats(home.id);
  const skin = resolveHomeSkin(skinWallet ? getDemoActiveSkin(skinWallet, settings.skin, skinTime) : settings.skin);
  const appliedRentalEnd = skinWallet && activeRental(skinWallet, skin.id, skinTime);
  const profile = { ...home, mood: settings.mood ?? home.mood, description: settings.bio ?? home.description };

  useEffect(() => {
    if (!isOwnPage) return undefined;
    function restoreWallet(event) {
      if (event.persisted) {
        setSkinWallet(readDemoWallet());
        setSkinTime(Date.now());
      }
    }
    window.addEventListener('pageshow', restoreWallet);
    return () => window.removeEventListener('pageshow', restoreWallet);
  }, [isOwnPage]);

  useEffect(() => {
    if (!appliedRentalEnd) return undefined;
    const refresh = window.setTimeout(() => setSkinTime(Date.now()),
      Math.min(2_147_483_647, Math.max(1, appliedRentalEnd - Date.now())));
    return () => window.clearTimeout(refresh);
  }, [appliedRentalEnd, skinTime]);

  function changeSkin(id) {
    try {
      setSkinWallet(selectDemoSkin(id));
      setSkinTime(Date.now());
      setStorageError('');
    } catch (error) {
      setStorageError(error.message);
    }
  }

  // 사용 중인 홈피의 설정을 저장하고 프로필과 홈 화면에 함께 반영한다.
  function updateSettings(update) {
    const next = update(currentSettings.current);
    try {
      saveHomeSettings(home.id, next);
      currentSettings.current = next;
      setSettings(next);
      setStorageError('');
      return true;
    } catch {
      setStorageError('이 탭의 저장 공간이 부족해요. 더 작은 이미지를 선택하거나 예시 데이터를 지운 뒤 다시 시도해 주세요.');
      return false;
    }
  }

  // 여러 플레이어가 동시에 재생되지 않도록 현재 곡만 남긴다.
  function pauseOtherPlayers(event) {
    if (event.target.tagName !== 'AUDIO') return;
    for (const player of event.currentTarget.querySelectorAll('audio')) {
      if (player !== event.target) player.pause();
    }
  }

  const guestbook = isPage ? {
    entries: settings.guestEntries,
    actor,
    isOwner: canEdit,
    reportSection: !isOwnPage ? section.id : null,
  } : undefined;
  const skinAccess = skinWallet && { wallet: skinWallet, now: skinTime, active: skin.id, select: changeSkin };
  const contentProps = { home: profile, track, stats, settings, onUpdate: updateSettings, canEdit, guestbook, skinAccess };
  const storageNotice = storageError && <p className="home-storage-error" role="alert">{storageError}</p>;

  const Layout = isPage ? pageLayouts[skin.id] : undefined;
  const sectionContent = <MiniHomeContent {...contentProps} activeTab={section.id} onNavigate={onNavigate}
    isCompact={isPreview || Boolean(guide)} chatHomeId={isOwnPage ? actor.id : null} unreadChats={isOwnPage ? unreadChatSnapshot.split(' ') : []} />;
  const content = Layout ? (
    <Layout {...contentProps} section={section} skin={skin} track={playingTrack} headerAction={headerAction} details={details}>
      {sectionContent}
    </Layout>
  ) : (
    <>
      <header className="minihome-heading" inert={Boolean(guide)}>
        <div>
          <p className="minihome-owner">{home.nickname}의 미니홈피</p>
          <Title id={isPage ? 'minihome-title' : undefined}>{home.title}</Title>
        </div>
        {headerAction}
      </header>
      {details}
      <div className={guide ? 'minihome-layout minihome-layout-guided' : 'minihome-layout'}>
        <HomeSidebar home={profile} stats={stats} settings={settings} canEdit={canEdit} onUpdate={updateSettings} isGuided={Boolean(guide)} />
        {!isPage && <nav className="minihome-tabs" aria-label="미니홈피 메뉴">
          {homeSections.map((item, index) => {
            const current = item.id === section.id;
            const label = <><Icon name={item.icon} size={16} /> {item.label}</>;
            if (isPreview) return <span key={item.id} aria-current={current ? 'step' : undefined}>{label}</span>;
            if (onNavigate) {
              return (
                <button key={item.id} ref={(element) => { sectionRefs.current[index] = element; }} type="button"
                  aria-current={current ? 'step' : undefined} disabled={Boolean(guide) && !current} onClick={() => onNavigate(index)}>{label}</button>
              );
            }
            return <a key={item.id} href={homePath(home.id, item.id)} aria-current={current ? 'page' : undefined}>{label}</a>;
          })}
        </nav>}
        {guide}
        <article className="minihome-content" aria-label={section.label} inert={Boolean(guide) || isPreview}>
          <div className={isPreview ? 'preview-slide' : undefined} key={section.id}>
            {sectionContent}
          </div>
        </article>
        <HomeSideRail home={home} skin={skin} track={isPreview || guide ? { ...playingTrack, source: undefined } : playingTrack}
          isGuided={Boolean(guide)} isCompact={isPreview} />
      </div>
    </>
  );

  return (
    <div className={`minihome-shell home-skin-${skin.id} minihome-view-${view}${guide ? ' minihome-guided' : ''}`} onPlayCapture={pauseOtherPlayers}>
      {isPage ? <>
        <HomeHeader {...headerOptions} home={home} section={section.id} isOwner={isOwnPage} isMember={Boolean(actor)} unread={Boolean(unreadChatSnapshot)} />
        <div className="home-layout-columns">
          {Layout ? content : <div className="home-legacy-page">{content}</div>}
          <HomeSkinNavigation homeId={home.id} activeTab={section.id} />
        </div>
      </> : content}
      {storageNotice}
    </div>
  );
}
