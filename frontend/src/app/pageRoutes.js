import { demoHomes, demoHomeForRole } from '../features/minihome/model/demoHomes';
import { homeSections } from '../features/minihome/model/homeRoutes';
import { articleSamples } from '../features/home/model/highlights';
import { operationsRecords, opsSections } from '../features/support/model/demoOperations';

// 브라우저 주소를 서비스 페이지 또는 회원 홈피에 연결한다.
export function resolvePage(pathname, role, snapshot) {
  const path = pathname.replace(/\/+$/, '') || '/';

  if (path === '/') return { type: 'home', title: '오늘을 담는 작은 집' };
  if (path === '/login') return { type: 'login', title: '로그인' };
  if (path === '/signup') return { type: 'signup', title: '회원가입' };
  if (path === '/account/find-id') return { type: 'recover-id', title: '아이디 찾기' };
  if (path === '/account/reset-password') return { type: 'recover-password', title: '비밀번호 재설정' };
  if (path === '/account') return { type: 'account', title: '내 정보' };
  if (path === '/payment') return { type: 'payment', title: '단풍 충전' };
  if (path === '/admin/inquiries') return { type: 'admin-inquiries', title: '1:1 문의 관리' };
  if (path === '/admin') return { type: 'admin-home', title: '운영 관리' };
  if (path === '/admin/members') return { type: 'admin-members', title: '회원 관리' };
  if (path === '/admin/reports') return { type: 'admin-reports', title: '신고 관리' };
  const operationsSection = path.match(/^\/admin\/(products|notices|stories)$/)?.[1];
  if (operationsSection) return { type: 'admin-operations', section: operationsSection, title: opsSections[operationsSection].title };
  if (path === '/about') return { type: 'about', title: 'MapleDew란?' };
  if (path === '/terms') return { type: 'terms', title: '이용약관' };
  if (path === '/privacy') return { type: 'privacy', title: '개인정보처리방침' };
  if (path === '/rankings/homes') return { type: 'rank-homes', title: '인기 미니홈피' };
  if (path === '/rankings/music') return { type: 'rank-music', title: '인기 음악' };
  if (path === '/notices') return { type: 'notices', title: '공지사항' };
  if (path === '/help') return { type: 'help', title: '고객센터' };
  if (path === '/jukebox') return { type: 'jukebox', title: '주크박스' };
  if (path === '/plaza/promotions') return { type: 'plaza-promotions', title: '프로모션' };
  if (path === '/plaza/events') return { type: 'plaza-events', title: '이벤트' };
  if (path === '/stories' || path === '/stories/attendance') return { type: 'stories', title: 'MapleDew 이야기' };
  if (path === '/shop/dew') return { type: 'shop-dew', title: '이슬 상점' };
  if (path === '/shop/maple') return { type: 'shop-maple', title: '단풍 상점' };

  const article = path.startsWith('/stories/') && operationsRecords('stories', articleSamples, snapshot)
    .find((item) => item.state === 'active' && path === `/stories/${item.id}`);
  if (article) return { type: 'stories', title: article.title, article };

  const match = path.match(/^\/minihome\/([a-z0-9-]+)(?:\/([a-z]+))?$/);
  if (match) {
    const [, slug, sectionId = 'home'] = match;
    const ownHome = demoHomeForRole(role);
    if (!role && ['app', 'demo-member', 'demo-admin'].includes(slug)) return { type: 'app-login', title: '미니홈피 로그인' };
    const home = slug === 'app' || slug === ownHome?.id ? ownHome : demoHomes.find((item) => item.id === slug);
    const section = homeSections.find((item) => item.id === sectionId);

    if (home && section) {
      return { type: 'minihome', home, section, title: `${home.title} · ${section.label}` };
    }
  }

  return { type: 'missing', title: '페이지를 찾을 수 없어요' };
}
