import { MapleMark } from '../../../shared/ui/Brand';
import { Icon } from '../../../shared/ui/Icon';
import { homePath } from '../model/homeRoutes';

const myHome = '/minihome/app';
const shopLinks = [['/shop/dew', '이슬', 'drop'], ['/shop/maple', '단풍', 'maple'], ['/jukebox', '주크박스', 'music']];

export function HomeHeader({ home, section, isOwner, unread, onSearch, onLogin, onLogout, isAdmin, appMode, isMember, statusLabel }) {
  const officialLink = appMode ? { target: '_blank', rel: 'noopener' } : {};
  return (
    <header className="home-header">
      <a className="home-header-brand" href="/" {...officialLink}><MapleMark size={29} />MapleDew</a>
      <nav className="home-header-nav" aria-label="미니홈피 공통 메뉴">
        <a href={myHome} aria-current={isOwner && section === 'home' ? 'page' : undefined}><Icon name="home" size={18} />내 미니홈피</a>
        <a href={`${myHome}/profile#home-friends`}><Icon name="people" size={18} />일촌</a>
        <a href={homePath(home.id, 'guest')} aria-current={section === 'guest' ? 'page' : undefined}><Icon name="diary" size={18} />방명록</a>
        <a className="home-header-chat" href={`${myHome}/chat`} aria-current={isOwner && section === 'chat' ? 'page' : undefined}>
          <Icon name="chat" size={18} />채팅
          {unread && <span className="home-chat-new-dot" role="img" aria-label="읽지 않은 채팅" />}
        </a>
        <details className="home-header-shop" onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
        }} onKeyDown={(event) => {
          if (event.key !== 'Escape' || !event.currentTarget.open) return;
          event.preventDefault();
          event.currentTarget.open = false;
          event.currentTarget.querySelector('summary').focus();
        }}>
          <summary><Icon name="cart" size={18} />아이템샵<Icon name="down" size={13} /></summary>
          <ul>{shopLinks.map(([href, label, icon]) => <li key={href}>
            <a href={href} {...officialLink}>{icon === 'maple' ? <MapleMark size={17} /> : <Icon name={icon} size={17} />}{label}</a>
          </li>)}</ul>
        </details>
      </nav>
      <div className="home-header-actions">
        <span className="home-header-status">{statusLabel}</span>
        <button type="button" aria-label="홈피 찾기" title="홈피 찾기" onClick={onSearch}><Icon name="search" size={18} /></button>
        {isMember ? <>
          <a href="/account" aria-label="내 정보" title="내 정보" {...officialLink}><Icon name="profile" size={18} /></a>
          {isAdmin && <a href="/admin" {...officialLink}>운영 관리</a>}
          <button type="button" onClick={onLogout}>로그아웃</button>
        </> : <button type="button" onClick={onLogin}>로그인</button>}
      </div>
    </header>
  );
}
