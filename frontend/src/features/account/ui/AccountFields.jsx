import { useState } from 'react';
import { Icon } from '../../../shared/ui/Icon';

// 필드 설명과 오류를 입력 컨트롤에 연결한다.
export function AccountField({ name, title, hint, error, action, password, icon = password ? 'lock' : undefined, ...inputProps }) {
  const [visible, setVisible] = useState(false);
  const description = [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(' ');
  return (
    <div className="account-field">
      <label htmlFor={name}>{title}</label>
      <div className="account-input-row">
        <div className="account-input-box">
          {icon && <span className="account-input-icon"><Icon name={icon} size={18} /></span>}
          <input {...inputProps} id={name} name={name} type={password && !visible ? 'password' : (inputProps.type ?? 'text')}
            aria-invalid={Boolean(error)} aria-describedby={description || undefined} />
          {password && <button className="icon-button account-password-toggle" type="button" aria-controls={name}
            title={visible ? '비밀번호 숨기기' : '비밀번호 보기'}
            aria-label={visible ? '비밀번호 숨기기' : '비밀번호 보기'} onClick={() => setVisible(!visible)}>
            <Icon name={visible ? 'eye-off' : 'eye'} size={19} />
          </button>}
        </div>
        {action}
      </div>
      {hint && <small id={`${name}-hint`}>{hint}</small>}
      {error && <p className="account-field-error" id={`${name}-error`}>{error}</p>}
    </div>
  );
}

// 제출 오류를 한곳에서 확인하고 각 입력값으로 돌아갈 수 있게 한다.
export function AccountErrors({ errors, summaryRef }) {
  const messages = Object.entries(errors).filter(([, message]) => Boolean(message));
  if (!messages.length) return null;
  return (
    <div className="account-errors" role="alert" tabIndex={-1} ref={summaryRef}>
      <strong>입력 내용을 확인해 주세요.</strong>
      <ul>{messages.map(([name, message]) => (
        <li key={name}>{name === 'form' ? message : <a href={`#${name}`}>{message}</a>}</li>
      ))}</ul>
    </div>
  );
}
