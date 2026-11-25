import { useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';
import { homePath } from '../model/homeRoutes';
import { readDemoProfile } from '../../account/model/demoAccount';
import { MiniHomeWindow } from './MiniHomeWindow';
import { getDemoBackground } from '../../jukebox/model/musicShop';

// 회원 홈피의 프로필과 메뉴별 페이지를 배치한다.
export function MiniHomePage({ home, section, onSearch, onLogin, onLogout, isAdmin, appMode, viewerHome }) {
  const [shareState, setShareState] = useState('');
  const isPersonalDemo = home.id === viewerHome?.id;
  const actor = viewerHome && { ...viewerHome, nickname: readDemoProfile().nickname };
  const track = isPersonalDemo ? getDemoBackground() : undefined;
  const shareUrl = new URL(homePath(home.id), window.location.origin).href;

  // 홈피 주소를 복사하고 복사가 불가능하면 주소를 표시한다.
  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareState('copied');
    } catch {
      setShareState('manual');
    }
  }

  return (
    <section className="minihome-page container" aria-labelledby="minihome-title">
      <MiniHomeWindow home={isPersonalDemo ? { ...home, nickname: actor.nickname } : home} section={section} track={track} actor={actor}
        headerOptions={{ onSearch, onLogin, onLogout, isAdmin, appMode, statusLabel: isPersonalDemo ? '체험 계정' : '공개 예시 홈피' }} headerAction={
          !isPersonalDemo && <button className="button button-outline" type="button" onClick={copyAddress}><Icon name="copy" size={17} /> 주소 복사</button>
        } details={shareState && (
          <p className="minihome-share" role="status">{shareState === 'copied' ? '홈피 주소를 복사했어요.' : `공유 주소: ${shareUrl}`}</p>
        )}
      />
    </section>
  );
}
