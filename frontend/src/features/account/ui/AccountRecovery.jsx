import { useLayoutEffect, useRef, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { codeLifetimeMs, emailExampleCode, passwordError } from '../model/accountValidation';
import { demoAccount, demoAdmin, saveDemoCredential } from '../model/demoAccount';
import { demoMemberStatus } from '../../support/model/demoModeration';
import { AccountField } from './AccountFields';

export function AccountRecovery({ mode, onClose, onLogin }) {
  const reset = mode === 'recover-password';
  const title = reset ? '비밀번호 재설정' : '아이디 찾기';
  const [email, setEmail] = useState('');
  const emailRole = email.trim().toLowerCase() === demoAdmin.email ? 'admin' : 'member';
  const identity = emailRole === 'admin' ? demoAdmin : demoAccount;
  const [code, setCode] = useState('');
  const [challenge, setChallenge] = useState(null);
  const [verifiedUntil, setVerifiedUntil] = useState(0);
  const [password, setPassword] = useState('');
  const [confirmation, setConfirmation] = useState('');
  const [notice, setNotice] = useState(null);
  const [error, setError] = useState('');
  const [finished, setFinished] = useState(false);
  const [busy, setBusy] = useState(false);
  const [nextFocus, setNextFocus] = useState('');
  const codeRef = useRef(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const noticeRef = useRef(null);
  const resultRef = useRef(null);

  useLayoutEffect(() => {
    if (!nextFocus) return;
    ({ email: emailRef, code: codeRef, password: passwordRef, notice: noticeRef, result: resultRef })[nextFocus].current?.focus();
    setNextFocus('');
  }, [nextFocus]);

  function sendCode(event) {
    event.preventDefault();
    if (email.trim().toLowerCase() !== identity.email || demoMemberStatus(identity.username) !== 'active') {
      setError('이용 가능한 체험 계정의 가입 이메일을 확인해 주세요.');
      setNextFocus('email');
      return;
    }
    setChallenge({ expires: Date.now() + codeLifetimeMs, attempts: 0 });
    setCode('');
    setError('');
    setNextFocus('code');
  }

  function showNotice(expired) {
    setNotice(expired ? 'expired' : 'invalid');
    setNextFocus('notice');
  }

  function verify(event) {
    event.preventDefault();
    if (!challenge || Date.now() >= challenge.expires || challenge.attempts >= 5) {
      showNotice(true);
      return;
    }
    if (code !== emailExampleCode) {
      const attempts = challenge.attempts + 1;
      setChallenge({ ...challenge, attempts });
      showNotice(attempts >= 5);
      return;
    }
    if (reset) {
      setVerifiedUntil(challenge.expires);
      setNextFocus('password');
    } else {
      setFinished(true);
      setNextFocus('result');
    }
    setCode('');
  }

  function retry() {
    if (notice === 'expired') {
      setChallenge({ expires: Date.now() + codeLifetimeMs, attempts: 0 });
      setVerifiedUntil(0);
      setPassword('');
      setConfirmation('');
    }
    setCode('');
    setNotice(null);
    setError('');
    setNextFocus('code');
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    if (Date.now() >= verifiedUntil) { showNotice(true); return; }
    const issue = passwordError(password, identity.username) || (password !== confirmation ? '비밀번호 확인 값이 일치하지 않아요.' : '');
    if (issue) { setError(issue); setNextFocus('password'); return; }
    setBusy(true);
    try {
      await saveDemoCredential(password, () => Date.now() < verifiedUntil && demoMemberStatus(identity.username) === 'active', emailRole);
      setPassword('');
      setConfirmation('');
      setFinished(true);
      setNextFocus('result');
    } catch {
      if (Date.now() >= verifiedUntil) showNotice(true);
      else { setError('비밀번호를 저장하지 못했어요. 다시 시도해 주세요.'); setNextFocus('password'); }
    } finally {
      setBusy(false);
    }
  }

  return <Dialog title={title} icon="lock" className="account-dialog" onClose={onClose}>
    {notice ? <div className="account-form">
      <section className="account-errors" tabIndex={-1} ref={noticeRef}>
        <strong>{notice === 'expired' ? '인증 코드가 만료됐거나 입력 횟수를 초과했어요.' : '인증 코드가 일치하지 않아요.'}</strong>
        <p>{notice === 'expired' ? '새 체험 코드를 받아 다시 입력하세요.' : '숫자 여섯 자리를 확인해 주세요.'}</p>
      </section>
      <button className="button button-dark" type="button" onClick={retry}>{notice === 'expired' ? '새 코드 받고 돌아가기' : '다시 입력'}</button>
    </div> : finished ? <div className="account-form">
      <div tabIndex={-1} ref={resultRef} className="account-success">
        <p>{reset ? '체험 계정의 비밀번호를 변경했어요.' : <>가입 아이디는 <strong>{identity.username}</strong>입니다.</>}</p>
      </div>
      <button className="button button-dark" type="button" onClick={onLogin}>로그인으로 돌아가기</button>
    </div> : verifiedUntil ? <form className="account-form" onSubmit={save}>
      <AccountField ref={passwordRef} name="recovery-password" title="새 비밀번호" password autoComplete="new-password"
        value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} error={error} maxLength={256} required />
      <AccountField name="recovery-confirmation" title="새 비밀번호 확인" password autoComplete="new-password"
        value={confirmation} onChange={(event) => setConfirmation(event.target.value)} maxLength={256} required />
      <button className="button button-dark" type="submit" disabled={busy}>비밀번호 재설정</button>
    </form> : <>
      <p className="account-caption">체험 이메일({demoAccount.email}, {demoAdmin.email})의 인증 코드는 이 화면에 표시돼요.</p>
      <form className="account-form" noValidate onSubmit={sendCode}>
        <AccountField ref={emailRef} name="recovery-email" title="가입 이메일" type="email" autoComplete="email"
          value={email} error={error} onChange={(event) => { setEmail(event.target.value); setChallenge(null); setCode(''); setError(''); }} />
        <button className="button button-outline" type="submit">{challenge ? '새 코드 받기' : '예시 코드 받기'}</button>
      </form>
      {challenge && <form className="account-form account-recovery-code" onSubmit={verify} noValidate>
        <AccountField ref={codeRef} name="recovery-code" title="이메일 인증 코드" inputMode="numeric" autoComplete="one-time-code"
          hint={`체험 코드 ${emailExampleCode} · 유효 시간 5분`} maxLength={6} value={code} onChange={(event) => setCode(event.target.value)} />
        <button className="button button-dark" type="submit">인증 코드 확인</button>
      </form>}
      <p className="account-footer"><button className="account-switch" type="button" onClick={onLogin}>로그인으로 돌아가기</button></p>
    </>}
  </Dialog>;
}
