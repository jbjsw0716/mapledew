import { Brand } from '../ui/Brand';
import { Icon } from '../ui/Icon';
import { HeaderMenu } from './ServiceHomeMenu';
import { FloatingTools } from '../../features/support/ui/FloatingTools';
import { ThemeSwitcher } from './ThemeSwitcher';

// 메인과 후속 페이지에서 쓸 헤더와 푸터를 배치한다.
export function SiteLayout({ children, onLogout, onSearch, onComingSoon, myHomeHref, isAdmin, pageType, onTour, onAuth, appMode }) {
  if (pageType === 'minihome') return (
    <>
      <a className="skip-link" href="#main-content">본문으로 건너뛰기</a>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </>
  );

  if (appMode) return (
    <>
      <header className="site-header">
        <div className="container header-inner">
          <a className="button button-text" href="/minihome/app">MapleDew 미니홈피</a>
          <div className="header-actions">
            <button type="button" className="button button-text" onClick={onSearch}>홈피 찾기</button>
            {myHomeHref && <a className="button button-outline" href="/account" target="_blank" rel="noopener">내 정보</a>}
            {isAdmin && <a className="button button-outline" href="/admin" target="_blank" rel="noopener">운영 관리</a>}
          </div>
        </div>
      </header>
      <main id="main-content" tabIndex={-1}>{children}</main>
    </>
  );

  return (
    <div className="official-site">
      <a className="skip-link" href="#main-content">본문으로 건너뛰기</a>
      <header className="site-header">
        <div className="container site-bar">
          <Brand />
          <div className="header-navigation">
          <nav className="main-nav" aria-label="서비스 메뉴">
            <HeaderMenu label="서비스 소개" isCurrent={['home', 'about', 'stories'].includes(pageType)}>
              <li><a href="/about" aria-current={pageType === 'about' ? 'page' : undefined}>MapleDew란?</a></li>
              <li><a href="/stories" aria-current={pageType === 'stories' ? 'page' : undefined}>MapleDew 이야기</a></li>
            </HeaderMenu>
            <HeaderMenu label="인기" isCurrent={['rank-homes', 'rank-music'].includes(pageType)}>
              <li><a href="/rankings/homes" aria-current={pageType === 'rank-homes' ? 'page' : undefined}>인기 미니홈피</a></li>
              <li><a href="/rankings/music" aria-current={pageType === 'rank-music' ? 'page' : undefined}>인기 음악</a></li>
            </HeaderMenu>
            <HeaderMenu label="상점" isCurrent={pageType === 'shop-dew' || pageType === 'shop-maple'}>
              <li><a href="/shop/dew" aria-current={pageType === 'shop-dew' ? 'page' : undefined}>이슬</a></li>
              <li><a href="/shop/maple" aria-current={pageType === 'shop-maple' ? 'page' : undefined}>단풍</a></li>
            </HeaderMenu>
            <HeaderMenu label="광장" isCurrent={pageType.startsWith('plaza-')}>
              <li><a href="/plaza/promotions" aria-current={pageType === 'plaza-promotions' ? 'page' : undefined}>프로모션</a></li>
              <li><a href="/plaza/events" aria-current={pageType === 'plaza-events' ? 'page' : undefined}>이벤트</a></li>
            </HeaderMenu>
            <a href="/jukebox" aria-current={pageType === 'jukebox' ? 'page' : undefined}>주크박스</a>
            <button type="button" onClick={() => onComingSoon('기프티콘')}>기프티콘 <span className="nav-status">준비 중</span></button>
            <HeaderMenu label="더 보기" isCurrent={['notices', 'help', 'payment'].includes(pageType)}>
              <li><button type="button" onClick={onTour}>튜토리얼</button></li>
              <li><a href="/notices" aria-current={pageType === 'notices' ? 'page' : undefined}>공지사항</a></li>
              <li><a href="/help" aria-current={pageType === 'help' ? 'page' : undefined}>고객센터</a></li>
              <li><a href="/payment" aria-current={pageType === 'payment' ? 'page' : undefined}>결제</a></li>
            </HeaderMenu>
          </nav>
          </div>
          <div className="header-actions">
            <button className="site-search" type="button" onClick={onSearch}>
              <Icon name="search" size={17} /><span>미니홈피, 닉네임, 글 검색하기</span>
            </button>
            <ThemeSwitcher />
            {myHomeHref || isAdmin ? (
              <>
                <a className="button button-dark" href="/account" aria-current={pageType === 'account' ? 'page' : undefined}>내 정보</a>
                {isAdmin && <a className="button button-outline" href="/admin" aria-current={pageType.startsWith('admin-') ? 'page' : undefined}>운영 관리</a>}
                <button className="button button-text" type="button" onClick={onLogout}>로그아웃</button>
              </>
            ) : (
              <button type="button" className="button button-dark" onClick={() => onAuth('login')}><Icon name="profile" size={16} />로그인</button>
            )}
          </div>
        </div>
      </header>
      <main id="main-content" className={pageType !== 'home' && pageType !== 'minihome' ? 'official-subpage' : undefined} tabIndex={-1}>
        {children}
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div className="footer-top">
            <Brand />
            <nav className="footer-links" aria-label="하단 메뉴">
              <a href="/about">MapleDew란?</a>
              <a href="/terms">이용약관</a>
              <a className="footer-privacy" href="/privacy">개인정보처리방침</a>
              <a href="/notices">공지사항</a>
              <a href="/help">고객센터</a>
            </nav>
          </div>
          <dl className="footer-details">
            <div><dt>대표자</dt><dd>홍길동</dd></div>
            <div><dt>주소</dt><dd>서울특별시 가상구 메이플로 10</dd></div>
            <div><dt>문의</dt><dd><a href="mailto:support@mapledew.example">support@mapledew.example</a></dd></div>
          </dl>
          <small>© MapleDew</small>
        </div>
      </footer>
      <FloatingTools onAuth={onAuth} />
    </div>
  );
}
