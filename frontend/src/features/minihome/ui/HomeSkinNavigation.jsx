import { Icon } from '../../../shared/ui/Icon';
import { homePath, homeSections } from '../model/homeRoutes';

export function HomeSkinNavigation({ homeId, activeTab }) {
  return (
    <nav className="home-section-nav" aria-label="미니홈피 메뉴">
      {homeSections.map(({ id, icon, label }) => (
        <a key={id} href={homePath(homeId, id)} aria-current={id === activeTab ? 'page' : undefined}>
          <Icon name={icon} size={17} />{label}
        </a>
      ))}
    </nav>
  );
}
