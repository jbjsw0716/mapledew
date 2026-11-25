import { useEffect, useRef, useState } from 'react';
import { driver } from 'driver.js';
import 'driver.js/dist/driver.css';
import { Dialog } from '../../../shared/ui/Dialog';
import { demoHomes } from '../model/demoHomes';
import { homeSections } from '../model/homeRoutes';
import { MiniHomeWindow } from './MiniHomeWindow';
import './minihome-tour.css';

const instructions = {
  home: '홈에서 방문 수와 미니홈피의 첫 화면을 볼 수 있어요.',
  profile: '방문 수를 확인해요. 로그인 후 내 홈피에서 사진 폴더와 미니룸을 꾸밀 수 있어요.',
  diary: '다이어리에서 하루의 기록을 읽어요.',
  photo: '사진첩에서 홈피 주인이 모은 사진을 둘러봐요.',
  guest: '방명록은 홈피 주인에게 안부를 남기는 곳이에요.',
  jukebox: '곡을 골라 재생하고 예시 음원을 재생목록에 추가할 수 있어요.',
  game: '끝말잇기에서 마지막 글자로 시작하는 단어를 이어 보세요.',
  chat: '일촌 1:1과 그룹 대화의 예시 화면을 둘러보세요.',
  wave: '인기 일촌과 추천 일촌 카드를 옆으로 넘겨 다른 홈피를 찾아요.',
};

// 선택한 기능을 같은 대화상자 안에서 단계별로 안내한다.
export function MiniHomeTour({ onClose }) {
  const [step, setStep] = useState(0);
  const [isGuided, setIsGuided] = useState(true);
  const guide = useRef(null);
  const guidePanel = useRef(null);
  const guideToggle = useRef(null);
  const stepButtons = useRef([]);
  const section = homeSections[step];

  // Driver.js 안내를 네이티브 모달 안에 표시하고 단계와 예시 화면을 맞춘다.
  useEffect(() => {
    if (!isGuided) return undefined;
    const panel = guidePanel.current;
    const initialStep = stepButtons.current.findIndex((button) => button?.hasAttribute('aria-current'));

    const tour = driver({
      steps: homeSections.map((item, index) => ({
        element: stepButtons.current[index],
        popover: { title: item.label, description: instructions[item.id] },
      })),
      animate: false,
      overlayOpacity: 0,
      stagePadding: 0,
      allowClose: false,
      allowKeyboardControl: false,
      showButtons: ['previous', 'next'],
      showProgress: true,
      progressText: '{{current}} / {{total}}',
      prevBtnText: '이전',
      nextBtnText: '다음',
      doneBtnText: '안내 마치기',
      onHighlightStarted: (_, __, { state }) => {
        // Driver.js가 이전 팝오버를 교체할 수 있도록 원래 부모로 돌려놓는다.
        if (state.popover) document.body.append(state.popover.wrapper);
        setStep(state.activeIndex);
      },
      onPopoverRender: (popover) => panel.append(popover.wrapper),
      onNextClick: (_, __, { driver: currentTour }) => {
        if (currentTour.hasNextStep()) currentTour.moveNext();
        else finishGuide();
      },
    });

    guide.current = tour;
    const start = window.requestAnimationFrame(() => tour.drive(Math.max(0, initialStep)));

    return () => {
      window.cancelAnimationFrame(start);
      if (tour.isActive()) tour.destroy();
      guide.current = null;
    };
  }, [isGuided]);

  // 안내만 종료하고 현재 미니홈피 화면에 머무른다.
  function finishGuide() {
    setIsGuided(false);
    window.requestAnimationFrame(() => guideToggle.current?.focus());
  }

  // 안내 활성 여부에 맞춰 선택한 미니홈피 메뉴를 연다.
  function navigate(index) {
    if (guide.current?.isActive()) guide.current.moveTo(index);
    else setStep(index);
  }

  return (
    <Dialog title="미니홈피 체험" icon="home" onClose={onClose} nativeTabOrder className="minihome-tour-dialog">
      <div className="tour-toolbar">
        <span className="sample-label">예시 미니홈피</span>
        <button className="button button-outline" ref={guideToggle} type="button" onClick={isGuided ? finishGuide : () => setIsGuided(true)}>
          {isGuided ? '안내 숨기기' : '안내 다시 보기'}
        </button>
      </div>
      <MiniHomeWindow home={demoHomes[0]} section={section} view="tour" sectionRefs={stepButtons} onNavigate={navigate}
        guide={isGuided ? <div className="tour-guide" ref={guidePanel} style={{ '--step-index': step }} /> : undefined} />
    </Dialog>
  );
}
