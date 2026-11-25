import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { AccountField } from './AccountFields';
import { nicknameError, passwordError } from '../model/accountValidation';
import { changeDemoPassword, demoIdentity, getDemoRole, saveDemoNickname } from '../model/demoAccount';

export function AccountEditing({ field, nickname, onClose, onSave }) {
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [completed, setCompleted] = useState(false);
  const editingNickname = field === 'nickname';
  async function submit(event) {
    event.preventDefault();
    if (busy) return;
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setError('');
    setBusy(true);
    try {
      if (editingNickname) {
        const invalid = nicknameError(values.nickname);
        if (invalid) throw new Error(invalid);
        onSave(saveDemoNickname(values.nickname.trim()));
      } else {
        const invalid = passwordError(values.next, demoIdentity(getDemoRole())?.username ?? '');
        if (invalid) throw new Error(invalid);
        if (values.next !== values.confirmation) throw new Error('새 비밀번호 확인이 일치하지 않아요.');
        if (values.current === values.next) throw new Error('현재와 다른 비밀번호를 입력해 주세요.');
        await changeDemoPassword(values.current, values.next);
        setCompleted(true);
      }
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }
  return <Dialog title={editingNickname ? '닉네임 수정' : '비밀번호 변경'} onClose={() => { if (!busy) onClose(); }}>
    {completed ? <div className="account-success">
      <p role="status">비밀번호를 변경했어요.</p>
      <button type="button" className="button button-dark" onClick={onClose} autoFocus>확인</button>
    </div> : <form className="account-form" onSubmit={submit}>
      <p className="board-note">현재 브라우저의 체험 계정에 반영돼요.</p>
      {editingNickname ? <AccountField name="nickname" title="새 닉네임" defaultValue={nickname} required maxLength={20} />
        : <>
          <AccountField name="current" title="현재 비밀번호" password autoComplete="current-password" required />
          <AccountField name="next" title="새 비밀번호" password autoComplete="new-password" required />
          <AccountField name="confirmation" title="새 비밀번호 확인" password autoComplete="new-password" required />
        </>}
      {error && <p className="account-field-error" role="alert">{error}</p>}
      <button className="button button-dark" type="submit" disabled={busy}>{busy ? '저장 중' : '저장'}</button>
    </form>}
  </Dialog>;
}
