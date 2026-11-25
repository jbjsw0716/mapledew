import { useCallback, useEffect, useMemo, useState, useSyncExternalStore } from 'react';
import { AccountPage } from '../features/account/ui/AccountPage';
import { beginDemoSession, endDemoSession, getDemoRole, sessionKey } from '../features/account/model/demoAccount';
import { HomePage } from '../features/home/ui/HomePage';
import { mostVisitedHome } from '../features/home/model/homeRankings';
import { demoHomeForRole, memberDemoHome } from '../features/minihome/model/demoHomes';
import { homePath } from '../features/minihome/model/homeRoutes';
import { MiniHomePage } from '../features/minihome/ui/MiniHomePage';
import { HomeSearchDialog } from '../features/minihome/ui/HomeSearchDialog';
import { MiniHomeTour } from '../features/minihome/ui/MiniHomeTour';
import { InstallDialog } from '../features/minihome/ui/InstallDialog';
import { getInstallState } from '../features/minihome/model/install';
import { StoriesPage } from '../features/home/ui/StoriesPage';
import { RankingsPage } from '../features/home/ui/RankingsPage';
import { ProjectInfoPage } from '../features/support/ui/ProjectInfoPage';
import { JukeboxPage } from '../features/jukebox/ui/JukeboxPage';
import { CurrencyPage } from '../features/shop/ui/CurrencyPage';
import { PaymentPage } from '../features/shop/ui/PaymentPage';
import { PlazaPage } from '../features/plaza/ui/PlazaPage';
import { ServiceInfoPage } from '../features/support/ui/ServiceInfoPage';
import { AdminInquiriesPage } from '../features/support/ui/AdminInquiriesPage';
import { AdminPage } from '../features/support/ui/AdminPage';
import { OperationsPage } from '../features/support/ui/OperationsPage';
import { operationsRecords, operationsSnapshot, subscribeToOperations } from '../features/support/model/demoOperations';
import { articleSamples } from '../features/home/model/highlights';
import { notices } from '../features/support/model/supportContent';
import { getDecorCatalog } from '../features/shop/model/decorCatalog';
import { moderationKey } from '../features/support/model/demoModeration';
import { SiteLayout } from '../shared/layout/SiteLayout';
import { Dialog } from '../shared/ui/Dialog';
import { resolvePage } from './pageRoutes';

const appHref = homePath(memberDemoHome.id);
const installHref = `${appHref}?install=1`;

// 독립 페이지 주소와 체험 계정을 공통 레이아웃에 연결한다.
export function App() {
  const [auth, setAuth] = useState(null);
  const [loginRequired, setLoginRequired] = useState(null);
  const [installOpen, setInstallOpen] = useState(() => window.location.pathname === appHref &&
    new URLSearchParams(window.location.search).get('install') === '1');
  const [sessionError, setSessionError] = useState('');
  const [searchMode, setSearchMode] = useState(null);
  const [isTourOpen, setIsTourOpen] = useState(false);
  const [comingSoon, setComingSoon] = useState(null);
  const [role, setRole] = useState(getDemoRole);
  const isDemoMember = Boolean(role);
  const snapshot = useSyncExternalStore(subscribeToOperations, operationsSnapshot);
  const records = useMemo(() => ({
    products: getDecorCatalog(snapshot),
    notices: operationsRecords('notices', notices, snapshot),
    stories: operationsRecords('stories', articleSamples, snapshot),
  }), [snapshot]);
  const published = useMemo(() => ({
    notices: records.notices.filter(({ state }) => state === 'active'),
    stories: records.stories.filter(({ state }) => state === 'active'),
  }), [records]);
  const initialPage = resolvePage(window.location.pathname, role, snapshot);
  const isAdmin = role === 'admin';
  const directAuth = ['login', 'signup', 'recover-id', 'recover-password'].includes(initialPage.type);
  const page = directAuth ? resolvePage('/', role) : initialPage;
  const redirectToAdmin = role === 'admin' && page.type === 'help' && window.location.hash === '#support-inbox';
  const authType = auth ? auth.type : directAuth ? initialPage.type : page.type === 'app-login' ? 'login' : null;
  const authLink = auth ? auth.link : directAuth ? new URLSearchParams(window.location.search).get('link') : null;

  function openAuth(type, link, intent = loginRequired ?? auth?.intent) {
    setLoginRequired(null);
    setAuth({ type, link, intent });
  }

  function closeAuth() {
    if (directAuth) window.history.replaceState(null, '', '/');
    setAuth({ type: null });
  }
  const myHomeHref = isDemoMember ? appHref : null;
  const appMode = getInstallState().standalone;

  // 현재 화면 위에서 미니홈피 체험을 연다.
  function openTour() {
    setIsTourOpen(true);
  }

  // 안내 인스턴스가 유지되도록 고정된 닫기 콜백을 전달한다.
  const closeTour = useCallback(() => setIsTourOpen(false), []);

  // 닉네임 검색 모달을 연다.
  function openSearch() {
    setSearchMode('homes');
  }

  // 현재 페이지를 브라우저 탭 제목에 표시한다.
  useEffect(() => {
    document.title = `${page.title} · MapleDew`;
  }, [page.title]);

  useEffect(() => {
    if (redirectToAdmin) window.location.replace('/admin/inquiries');
  }, [redirectToAdmin]);

  // 뒤로 가기로 복원된 화면에도 현재 체험 상태를 적용한다.
  useEffect(() => {
    function restoreSession(event) {
      if (event.persisted) {
        setRole(getDemoRole());
        setAuth(null);
        setLoginRequired(null);
        setInstallOpen(false);
        setSearchMode(null);
        setIsTourOpen(false);
        setComingSoon(null);
      }
    }

    // 설치된 창과 웹에서 로그인 상태 변경을 함께 반영한다.
    function syncSession(event) {
      if (event.key === sessionKey || event.key === moderationKey || event.key === null) setRole(getDemoRole());
    }

    window.addEventListener('pageshow', restoreSession);
    window.addEventListener('storage', syncSession);
    return () => {
      window.removeEventListener('pageshow', restoreSession);
      window.removeEventListener('storage', syncSession);
    };
  }, []);

  function openInstall() {
    if (!isDemoMember) setLoginRequired('install');
    else window.location.assign(installHref);
  }

  function closeInstall() {
    setInstallOpen(false);
    const url = new URL(window.location.href);
    if (url.searchParams.has('install')) {
      url.searchParams.delete('install');
      window.history.replaceState(window.history.state, '', url);
    }
  }

  // 로그인 상태와 창 종류에 따라 내 미니홈피 진입을 안내한다.
  function startHome() {
    if (!isDemoMember) setLoginRequired('home');
    else window.location.assign(appHref);
  }

  function browsePopularHome() {
    if (isDemoMember) window.location.assign(homePath(mostVisitedHome.id));
    else setLoginRequired('browse');
  }

  // 인기 회원 봄이의 예시 세션을 시작하고 목적지로 연결한다.
  function startDemo(linkProvider, role = 'member') {
    try {
      beginDemoSession(role);
      setRole(role);
      closeAuth();
      if (linkProvider) window.location.assign(`/account?link=${linkProvider}`);
      else if (auth?.intent === 'browse') window.location.assign(homePath(mostVisitedHome.id));
      else if (auth?.intent === 'home') window.location.assign(appHref);
      else if (auth?.intent === 'install') window.location.assign(installHref);
      else if (page.type === 'app-login') return;
      else if (appMode) window.location.assign(appHref);
      else if (role === 'admin' && page.type === 'home') window.location.assign('/admin');
    } catch {
      setSessionError('이 브라우저에서 로그인 상태를 저장할 수 없어요.');
    }
  }

  // 로그아웃을 앱과 웹 양쪽에 반영한다.
  function logout() {
    endDemoSession();
    setRole(null);
    window.location.assign(appMode ? appHref : '/');
  }

  if (redirectToAdmin) return null;

  return (
    <SiteLayout key={role ?? 'guest'} pageType={page.type} myHomeHref={myHomeHref} isAdmin={role === 'admin'} onLogout={logout} onSearch={appMode ? openSearch : () => setSearchMode('official')} onComingSoon={setComingSoon} onAuth={openAuth} onTour={openTour} appMode={appMode}>
      {page.type === 'home' && <HomePage articles={published.stories} isMember={isDemoMember} onStartHome={startHome} onInstall={openInstall} onTour={openTour} onSearch={openSearch} onBrowse={browsePopularHome} />}
      {page.type === 'account' && <AccountPage type="account" isMember={isDemoMember} appHref={appHref} onAuth={openAuth} />}
      {page.type === 'admin-inquiries' && <AdminInquiriesPage role={role} onAuth={() => openAuth('login')} />}
      {['admin-home', 'admin-members', 'admin-reports'].includes(page.type) && <AdminPage type={page.type} title={page.title} role={role}
        onAuth={() => openAuth('login')} />}
      {page.type === 'admin-operations' && (isAdmin
        ? <OperationsPage section={page.section} records={records[page.section]} snapshot={snapshot} />
        : <AdminPage type={page.type} title={page.title} role={role} onAuth={() => openAuth('login')} />)}
      {page.type === 'app-login' && <section className="container account-page">
        <div className="account-card">
          <header className="account-heading"><h1>미니홈피 로그인</h1></header>
          <button className="button button-dark" type="button" onClick={() => openAuth('login')}>로그인</button>
        </div>
      </section>}
      {authType && <AccountPage key={authType} type={authType} isMember={isDemoMember} appHref={appHref}
        onAuth={openAuth} onClose={closeAuth} onStartDemo={startDemo} link={authLink} />}
      {page.type === 'minihome' && <MiniHomePage home={page.home} section={page.section} onSearch={openSearch} onLogin={() => openAuth('login')}
        onLogout={logout} isAdmin={isAdmin} appMode={appMode} viewerHome={demoHomeForRole(role)} />}
      {page.type === 'jukebox' && <JukeboxPage myHomeHref={myHomeHref} onAccount={startHome} onAuth={() => openAuth('login')} />}
      {page.type === 'payment' && <PaymentPage isMember={isDemoMember} onAuth={() => openAuth('login')} />}
      {page.type.startsWith('plaza-') && <PlazaPage type={page.type} title={page.title} role={role} onAuth={() => openAuth('login')} />}
      {['shop-dew', 'shop-maple'].includes(page.type) && <CurrencyPage type={page.type} title={page.title}
        catalog={records.products} isAdmin={isAdmin} isMember={isDemoMember} onAuth={() => openAuth('login')} appHref={appHref} />}
      {page.type === 'stories' && <StoriesPage article={page.article} posts={published.stories} isAdmin={isAdmin} />}
      {['rank-homes', 'rank-music'].includes(page.type) && <RankingsPage type={page.type} title={page.title} />}
      {['about', 'terms', 'privacy'].includes(page.type) && <ProjectInfoPage type={page.type} title={page.title} />}
      {['notices', 'help', 'missing'].includes(page.type) && <ServiceInfoPage type={page.type} title={page.title} posts={published.notices} role={role} onAuth={() => openAuth('login')} />}
      {searchMode && <HomeSearchDialog posts={searchMode === 'official' ? published.stories : undefined} onClose={() => setSearchMode(null)} />}
      {isTourOpen && <MiniHomeTour onClose={closeTour} />}
      {comingSoon && (
        <Dialog title={comingSoon} onClose={() => setComingSoon(null)}>
          <p className="dialog-message">서비스 준비 중이에요.</p>
        </Dialog>
      )}
      {loginRequired && <Dialog title="로그인이 필요해요" icon="home" onClose={() => setLoginRequired(null)}>
        <p className="dialog-message">{loginRequired === 'browse'
          ? '인기 순위 1위 미니홈피를 구경하려면 로그인해 주세요.'
          : loginRequired === 'install' ? '미니홈피 앱을 설치하려면 로그인해 주세요.' : '내 미니홈피를 열려면 로그인해 주세요.'}</p>
        <button type="button" className="button button-dark" onClick={() => openAuth('login')}>로그인 화면으로</button>
      </Dialog>}
      {installOpen && isDemoMember && !appMode && <InstallDialog appHref={appHref} onClose={closeInstall} />}
      {sessionError && <Dialog title="로그인 안내" onClose={() => setSessionError('')}><p role="alert">{sessionError}</p></Dialog>}
    </SiteLayout>
  );
}
