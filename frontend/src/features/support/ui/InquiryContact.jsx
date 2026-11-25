import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { inquiryCategories, saveDemoInquiry } from '../model/demoInquiries';

export function InquiryContact({ role, onAuth }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    try {
      const inquiry = saveDemoInquiry(Object.fromEntries(new FormData(event.currentTarget)));
      window.location.assign(`/account?inquiry=${inquiry.id}#inquiries`);
    } catch (failure) {
      setError(failure.message);
    }
  }

  return (
    <section className="service-info-panel" id="contact" aria-labelledby="contact-title">
      <h2 id="contact-title">1:1 문의</h2>
      <p>자주 묻는 질문에서 답을 찾지 못했다면 문의를 남겨 주세요. 작성한 문의와 답변은 내 정보에서 확인할 수 있어요.</p>
      <div className="about-actions">
        <button className="button button-dark" type="button" onClick={role ? () => { setError(''); setOpen(true); } : onAuth}>
          {role ? '문의 작성' : '로그인하고 문의하기'}
        </button>
        {role && <a className="button button-outline" href="/account#inquiries">내 문의 내역</a>}
      </div>
      {open && role && <Dialog title="1:1 문의 작성" className="board-dialog" onClose={() => setOpen(false)}>
        <form className="board-form" onSubmit={submit}>
          <p className="board-note">작성 내용은 이 브라우저에 저장돼요. 비밀번호나 연락처 등 민감한 정보는 입력하지 마세요.</p>
          <label>문의 유형<select name="category" defaultValue="" required>
            <option value="" disabled>유형을 선택해 주세요</option>
            {inquiryCategories.map((category) => <option key={category}>{category}</option>)}
          </select></label>
          <label>제목<input name="title" maxLength={80} required /></label>
          <label>문의 내용<textarea name="body" rows={6} maxLength={2000} required /></label>
          {error && <p className="board-error" role="alert">{error}</p>}
          <button className="button button-dark" type="submit">문의 저장</button>
        </form>
      </Dialog>}
    </section>
  );
}
