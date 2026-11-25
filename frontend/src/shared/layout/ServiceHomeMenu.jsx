import { Icon } from '../ui/Icon';

// 헤더의 하위 메뉴를 마우스와 키보드로 열 수 있게 한다.
export function HeaderMenu({ label, isCurrent, children }) {
  // 마우스로 메뉴에 들어가면 하위 항목을 펼친다.
  function openOnHover(event) {
    if (event.pointerType === 'mouse') event.currentTarget.open = true;
  }

  // 마우스가 벗어나도 하위 링크에 포커스가 있으면 메뉴를 유지한다.
  function closeOnPointerLeave(event) {
    if (event.pointerType === 'mouse' && !event.currentTarget.querySelector('ul').contains(document.activeElement)) {
      event.currentTarget.open = false;
    }
  }

  // 다른 요소로 포커스가 이동하면 펼친 메뉴를 닫는다.
  function closeOnBlur(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      event.currentTarget.open = false;
    }
  }

  // Escape를 누르면 메뉴를 닫고 메뉴 이름에 포커스를 돌린다.
  function closeOnEscape(event) {
    if (event.key === 'Escape' && event.currentTarget.open) {
      event.currentTarget.open = false;
      event.currentTarget.querySelector('summary').focus();
    }
  }

  // 마우스로 펼친 메뉴는 제목을 눌러도 유지한다.
  function keepOpenOnMouseClick(event) {
    if (event.detail > 0 && window.matchMedia('(hover: hover)').matches && event.currentTarget.parentElement.open) {
      event.preventDefault();
    }
  }

  // 하위 메뉴를 선택했을 때 펼친 메뉴를 닫는다.
  function closeOnSelection(event) {
    const item = event.target.closest('a, button');
    if (!item) return;
    if (item.tagName === 'BUTTON') event.currentTarget.querySelector('summary').focus();
    event.currentTarget.open = false;
  }

  return (
    <details className="service-home-menu" onBlur={closeOnBlur} onKeyDown={closeOnEscape} onClick={closeOnSelection} onPointerEnter={openOnHover} onPointerLeave={closeOnPointerLeave}>
      <summary onClick={keepOpenOnMouseClick} aria-current={isCurrent ? 'location' : undefined}>
        <span className="menu-label">{label}</span><Icon name="down" size={12} />
      </summary>
      <ul>{children}</ul>
    </details>
  );
}

