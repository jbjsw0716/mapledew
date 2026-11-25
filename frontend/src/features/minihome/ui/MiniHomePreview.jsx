import { useEffect, useState } from 'react';
import { homeSections } from '../model/homeRoutes';
import { MiniHomeContent } from './MiniHomeContent';
import { demoVisitStats } from '../model/demoHomes';
import { readHomeSettings } from '../model/homeDemoContent';
import { Icon } from '../../../shared/ui/Icon';
import { MapleMark } from '../../../shared/ui/Brand';

const featuredTabs = ['home', 'photo', 'diary', 'guest'];

// 메인 미리보기의 아홉 화면을 일정한 크기로 순환한다.
export function MiniHomePreview({ home, onTour }) {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [settings] = useState(() => readHomeSettings(home.id));
  const section = homeSections[index];

  // 재생 중일 때만 3초 뒤 다음 미리보기로 이동한다.
  useEffect(() => {
    if (paused) return undefined;

    const timer = window.setTimeout(() => setIndex((current) => (current + 1) % homeSections.length), 3000);
    return () => window.clearTimeout(timer);
  }, [index, paused]);

  // 시스템에서 모션을 줄이도록 설정하면 자동 전환을 멈춘다.
  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)');

    function pauseForReducedMotion(event) {
      if (event.matches) setPaused(true);
    }

    preference.addEventListener('change', pauseForReducedMotion);
    return () => preference.removeEventListener('change', pauseForReducedMotion);
  }, []);

  // 선택한 화면으로 이동하고 자동 전환을 멈춘다.
  function browse(offset) {
    setPaused(true);
    setIndex((current) => (current + offset + homeSections.length) % homeSections.length);
  }

  return (
    <figure className="hero-visual welcome-preview">
      <div className="welcome-window">
        <div className="welcome-titlebar">
          <strong><MapleMark size={19} />MapleDew <Icon name="heart" size={14} /></strong>
          <span aria-hidden="true">−　□</span>
        </div>
        <div className="welcome-window-body">
          <nav className="welcome-tabs" aria-label="미니홈피 미리보기">
            <span className="welcome-avatar"><img src="/media/stickers/preview-cat.webp" width="50" height="50" alt="" /></span>
            {featuredTabs.map((id) => {
              const tab = homeSections.find((item) => item.id === id);
              return (
                <button key={id} type="button" aria-current={section.id === id ? 'step' : undefined}
                  onClick={() => { setPaused(true); setIndex(homeSections.indexOf(tab)); }}>
                  <Icon name={tab.icon} size={17} />{tab.label}
                </button>
              );
            })}
          </nav>
          {section.id === 'home' ? (
            <div className="welcome-room" key={section.id}>
              <p>메이플듀에 오신 걸 환영해요! <Icon name="heart" size={14} /></p>
            </div>
          ) : (
            <div className="welcome-scene minihome-shell" key={section.id} role="region" aria-label={section.label} tabIndex={0}>
              <div inert>
                <MiniHomeContent activeTab={section.id} home={home} stats={demoVisitStats(home.id)} settings={settings} isCompact canEdit={false} />
              </div>
            </div>
          )}
        </div>
        <button className="welcome-tag" type="button" onClick={onTour} aria-label="미니홈피 체험하기">
          <span>MapleDew<br />미니홈피<br /></span>미리보기 <Icon name="heart" size={12} />
        </button>
      </div>
      <figcaption className="preview-caption">
        <div className="preview-controls" role="group" aria-label="미리보기 조작">
          <button className="icon-button" type="button" aria-label="이전 화면" onClick={() => browse(-1)}><Icon name="left" size={17} /></button>
          <button className="icon-button" type="button" aria-label={paused ? '자동 전환 재생' : '자동 전환 멈춤'} onClick={() => setPaused((current) => !current)}>
            <Icon name={paused ? 'play' : 'pause'} size={16} />
          </button>
          <button className="icon-button" type="button" aria-label="다음 화면" onClick={() => browse(1)}><Icon name="right" size={17} /></button>
          <span className="preview-position" aria-live={paused ? 'polite' : 'off'}>{index + 1} / {homeSections.length}</span>
        </div>
      </figcaption>
    </figure>
  );
}

