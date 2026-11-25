import { useEffect, useRef, useState } from 'react';
import { AccountErrors, AccountField } from './AccountFields';
import { codeCooldownMs, codeLifetimeMs, emailError, emailExampleCode, validateSignup } from '../model/accountValidation';

const initial = { username: '', nickname: '', email: '', password: '', confirmation: '', consent: false, code: '' };

// 가입 유효성 검사와 예시 이메일 인증의 상태를 처리한다.
export function SignupForm({ onStartDemo }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [inline, setInline] = useState({});
  const [challenge, setChallenge] = useState(null);
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [clock, setClock] = useState(Date.now);
  const [nextSend, setNextSend] = useState(0);
  const [success, setSuccess] = useState(false);
  const notice = useRef(null);
  const summary = useRef(null);
  const codeInput = useRef(null);
  const remaining = Math.max(0, Math.ceil((nextSend - clock) / 1000));
  const address = values.email.trim().toLowerCase();
  const active = challenge?.address === address ? challenge : null;
  const verified = Boolean(verifiedEmail && address === verifiedEmail);

  // 재요청 대기 시간과 코드 만료 표시를 맞춘다.
  useEffect(() => {
    if (!challenge && !nextSend) return undefined;
    const timer = window.setInterval(() => setClock(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, [challenge, nextSend]);

  // 입력 수정 시 관련 오류와 이전 이메일 인증을 해제한다.
  function update(name, value) {
    setValues((current) => ({ ...current, [name]: value, ...(name === 'email' ? { code: '' } : {}) }));
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== name && !(name === 'email' && key === 'code'))));
    setInline((current) => ({ ...current, [name]: '', ...(name === 'email' ? { code: '' } : {}) }));
    if (name === 'email') {
      setChallenge(null);
      setVerifiedEmail('');
    }
  }

  // 연락처 형식과 재요청 대기 시간을 검사하고 예시 코드를 표시한다.
  function requestCode() {
    const error = emailError(values.email);
    setInline((current) => ({ ...current, email: error, code: '' }));
    if (error || Date.now() < nextSend) return;
    const now = Date.now();
    setValues((current) => ({ ...current, code: '' }));
    setChallenge({ address, expires: now + codeLifetimeMs, attempts: 0 });
    setClock(now);
    setNextSend(now + codeCooldownMs);
    setVerifiedEmail('');
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== 'email' && key !== 'code')));
    requestAnimationFrame(() => codeInput.current?.focus());
  }

  // 주소, 만료 시간과 입력 횟수를 확인하고 인증을 완료한다.
  function verifyCode() {
    let error = '';
    if (!active || Date.now() >= active.expires) error = '인증 코드가 만료됐어요. 새 코드를 요청해 주세요.';
    else if (active.attempts >= 5) error = '입력 횟수를 초과했어요. 새 코드를 요청해 주세요.';
    else if (!/^\d{6}$/.test(values.code)) error = '숫자 6자리를 입력해 주세요.';
    else if (values.code !== emailExampleCode) {
      const attempts = active.attempts + 1;
      setChallenge({ ...active, attempts });
      error = attempts < 5 ? `코드가 일치하지 않아요. 남은 입력 횟수 ${5 - attempts}회` : '입력 횟수를 초과했어요. 새 코드를 요청해 주세요.';
    }
    setInline((current) => ({ ...current, code: error }));
    if (error) return;
    setVerifiedEmail(address);
    setErrors((current) => Object.fromEntries(Object.entries(current).filter(([key]) => key !== 'code')));
  }

  // 모든 가입 요건을 검사하고 검토 결과에 포커스를 옮긴다.
  function submit(event) {
    event.preventDefault();
    const issues = validateSignup(values, verifiedEmail);
    setErrors(issues);
    if (Object.keys(issues).length) {
      requestAnimationFrame(() => summary.current?.focus());
      return;
    }
    setValues(initial);
    setSuccess(true);
    requestAnimationFrame(() => notice.current?.focus());
  }

  // 입력별 값과 흐림 시 검사 동작을 연결한다.
  function field(name) {
    return {
      name,
      value: values[name],
      error: inline[name] || errors[name],
      onChange: (event) => update(name, event.target.value),
      onBlur: () => {
        if (!values[name] || name === 'code') return;
        setInline((current) => ({ ...current, [name]: validateSignup(values, verifiedEmail)[name] }));
      },
    };
  }

  if (success) return (
    <section className="account-success" tabIndex={-1} ref={notice}>
      <h2>가입 정보 검증을 마쳤어요</h2>
      <p>이 화면에서 입력한 정보는 저장되지 않아요. 예시 계정으로 미니홈피 앱을 이용해 볼 수 있어요.</p>
      <button className="button button-dark" type="button" onClick={() => onStartDemo()}>예시 계정으로 시작</button>
    </section>
  );

  return (
    <form noValidate className="account-form" onSubmit={submit}>
      <AccountErrors errors={errors} summaryRef={summary} />
      <AccountField {...field('username')} title="아이디" icon="profile" autoComplete="username" autoCapitalize="none" maxLength={20} hint="영문 소문자로 시작하는 4~20자" required />
      <AccountField {...field('nickname')} title="닉네임" autoComplete="off" maxLength={20} required />
      <AccountField {...field('email')} title="이메일" type="email" autoComplete="off" maxLength={254} required
        action={<button className="button button-outline" type="button" disabled={remaining > 0 || verified} onClick={requestCode}>
          {verified ? '인증 완료' : remaining > 0 ? `${remaining}초 후 재요청` : '예시 코드 받기'}
        </button>} />
      {(active || errors.code) && (
        <AccountField ref={codeInput} {...field('code')} title="이메일 인증 코드" autoComplete="one-time-code" inputMode="numeric" maxLength={6}
          readOnly={verified} hint={verified ? '이메일 인증이 완료됐어요.' : active && clock < active.expires ? `체험 코드 ${emailExampleCode} · 유효 시간 5분` : '예시 코드를 요청해 주세요.'}
          action={<button className="button button-outline" type="button" onClick={verifyCode} disabled={!active || verified || clock >= active.expires || active.attempts >= 5}>확인</button>} />
      )}
      {active && !verified && (inline.code || clock >= active.expires) && <button type="button" className="button button-outline" onClick={() => {
        if (Date.now() >= active.expires || active.attempts >= 5) requestCode();
        else { update('code', ''); codeInput.current?.focus(); }
      }} disabled={(clock >= active.expires || active.attempts >= 5) && remaining > 0}>
        {clock >= active.expires || active.attempts >= 5 ? '새 코드 받고 돌아가기' : '다시 입력'}
      </button>}
      <AccountField {...field('password')} title="비밀번호" autoComplete="new-password" password maxLength={256} hint="15~128자 · 충분히 긴 문구를 사용할 수 있어요." required />
      <AccountField {...field('confirmation')} title="비밀번호 확인" autoComplete="new-password" password maxLength={256} required />
      <div className="account-consent">
        <label><input id="consent" type="checkbox" checked={values.consent} onChange={(event) => update('consent', event.target.checked)}
          aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? 'consent-error' : undefined} /> 이용약관과 개인정보 안내를 확인했어요</label>
        <p><a href="/terms">이용약관</a> · <a href="/privacy">개인정보 안내</a></p>
        {errors.consent && <p className="account-field-error" id="consent-error">{errors.consent}</p>}
      </div>
      <button className="button button-dark account-submit" type="submit">가입 정보 확인</button>
    </form>
  );
}
