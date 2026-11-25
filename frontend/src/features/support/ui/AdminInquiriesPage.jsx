import { InquiryInbox } from './InquiryInbox';
import { AdminNavigation } from './AdminPage';

export function AdminInquiriesPage({ role, onAuth }) {
  return (
    <section className="service-info container admin-inquiries-page" aria-labelledby="admin-inquiries-title">
      <header className="admin-inquiries-heading">
        <h1 id="admin-inquiries-title">1:1 문의 관리</h1>
        {role === 'admin' && <p>답변이 필요한 문의를 확인하고 운영팀 답변을 등록하세요.</p>}
      </header>
      {role === 'admin' ? <><AdminNavigation /><InquiryInbox role="admin" /></> : (
        <section className="service-info-panel">
          <h2>운영자 전용 화면</h2>
          <p>1:1 문의 관리는 운영자 계정으로 이용할 수 있어요.</p>
          {role === 'member' ? <a className="button button-dark" href="/account#inquiries">내 문의 내역 보기</a>
            : <button className="button button-dark" type="button" onClick={onAuth}>로그인</button>}
        </section>
      )}
    </section>
  );
}
