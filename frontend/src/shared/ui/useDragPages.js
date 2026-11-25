import { useRef, useState } from 'react';

// 포인터를 따라 움직이고 입력이 끝나면 인접 페이지로 이동한다.
export function useDragPages(pageCount, readOnly = false) {
  const [page, setPage] = useState(0);
  const gesture = useRef(null);
  const track = useRef(null);
  const skipClick = useRef(false);

  // 목록의 양 끝을 넘지 않도록 페이지를 이동한다.
  function move(offset) {
    setPage((current) => Math.min(pageCount - 1, Math.max(0, current + offset)));
  }

  // 드래그 시작 좌표를 기록한다.
  function start(event) {
    if (readOnly || !event.isPrimary || event.button !== 0) return;
    gesture.current = { x: event.clientX, y: event.clientY, dragging: false };
    skipClick.current = false;
  }

  // 카드가 손이나 포인터를 따라 움직이게 한다.
  function drag(event) {
    const origin = gesture.current;
    if (!origin || !event.isPrimary) return;
    const delta = event.clientX - origin.x;
    if (!origin.dragging) {
      if (Math.abs(delta) < 7 || Math.abs(delta) < Math.abs(event.clientY - origin.y)) return;
      origin.dragging = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      track.current.dataset.dragging = '';
    }
    const edge = (page === 0 && delta > 0) || (page === pageCount - 1 && delta < 0);
    const width = event.currentTarget.clientWidth;
    const offset = Math.max(-width, Math.min(width, delta));
    track.current.style.setProperty('--wave-drag', `${edge ? offset * 0.24 : offset}px`);
  }

  // 페이지에 정착시키거나 짧은 드래그를 원래 위치로 되돌린다.
  function finish(event) {
    if (!event.isPrimary) return;
    const origin = gesture.current;
    gesture.current = null;
    if (!origin?.dragging) return;
    const delta = event.clientX - origin.x;
    delete track.current.dataset.dragging;
    track.current.style.removeProperty('--wave-drag');
    skipClick.current = true;
    if (event.type === 'pointerup' && Math.abs(delta) >= Math.min(72, event.currentTarget.clientWidth * 0.23)) {
      move(delta < 0 ? 1 : -1);
    }
  }


  const viewportProps = {
    onPointerDown: start,
    onPointerMove: drag,
    onPointerUp: finish,
    onPointerCancel: finish,
    onLostPointerCapture: finish,
    onDragStart: (event) => event.preventDefault(),
    onClickCapture: (event) => {
      if (skipClick.current && event.detail > 0) event.preventDefault();
      skipClick.current = false;
    },
  };

  return { page, move, track, viewportProps };
}
