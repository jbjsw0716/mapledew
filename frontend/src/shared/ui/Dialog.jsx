import { useEffect, useId, useRef } from 'react';
import { Icon } from './Icon';

// 기본 대화상자를 열고 닫을 때 이전 포커스를 복원한다.
export function Dialog({ title, onClose, children, initialFocusRef, icon, wide = false, nativeTabOrder = false, className = '' }) {
  const dialogRef = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    dialog.showModal();
    initialFocusRef?.current?.focus();

    return () => {
      dialog.close();
      previousFocus?.focus();
    };
  }, [initialFocusRef]);

  // 모달 밖의 키보드 핸들러와 Escape 처리를 조정한다.
  function handleKeyDown(event) {
    if (nativeTabOrder && event.key === 'Tab') event.stopPropagation();
    if (event.key !== 'Escape' || event.nativeEvent.isComposing) return;

    event.preventDefault();
    event.stopPropagation();
    onClose();
  }

  return (
    <dialog ref={dialogRef} className={`dialog${wide ? ' dialog-wide' : ''}${className ? ` ${className}` : ''}`} aria-labelledby={titleId} onCancel={onClose} onKeyDown={handleKeyDown}>
      <div className="dialog-heading">
        <h2 id={titleId}>{icon && <Icon name={icon} size={21} />}{title}</h2>
        <button type="button" className="icon-button" aria-label="닫기" onClick={onClose}>
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
