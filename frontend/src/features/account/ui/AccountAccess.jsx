import { useRef, useState } from 'react';
import { BoardDate, BoardDialog } from '../../../shared/ui/BoardDialog';
import { Dialog } from '../../../shared/ui/Dialog';
import { Pagination } from '../../../shared/ui/Pagination';
import { listModerationReports, readModeration, reportTargetHref, updateModerationMember } from '../../support/model/demoModeration';
import { demoIdentity, endDemoSession, getDemoRole, verifyDemoPassword } from '../model/demoAccount';
import { AccountField } from './AccountFields';
import { ReportForm } from './ReportForm';
import { ReportAttachments } from '../../support/ui/ReportAttachments';
import '../../support/ui/reporting.css';

const perPage = 8;

export function MemberReports({ nickname }) {
  const identity = demoIdentity(getDemoRole());
  const reports = listModerationReports(readModeration()).filter((item) => item.reporter === identity?.username);
  const [page, setPage] = useState(0);
  const [selected, setSelected] = useState(null);
  const [formOpen, setFormOpen] = useState(false);
  const [notice, setNotice] = useState('');
  return <section className="account-card" aria-labelledby="my-reports">
    <div className="report-list-heading">
      <h2 id="my-reports">내 신고 내역</h2>
      <button className="button button-outline" type="button" onClick={() => setFormOpen(true)}>신고 접수</button>
    </div>
    {notice && <p className="shop-notice" role="status">{notice}</p>}
    {!reports.length && <p className="empty-state">접수한 신고가 없어요.</p>}
    <ul className="commerce-rows">{reports.slice(page * perPage, (page + 1) * perPage).map((report) => {
      const href = reportTargetHref(report);
      return <li key={report.id}>
      <span><strong>{report.category} · {report.title}</strong><small>{report.id} · <BoardDate value={report.date} /></small></span>
      <div className="member-report-actions">
        <span className="board-category">{report.result ? '처리 완료' : '접수'}</span>
        {href && <a className="button button-outline" href={href} aria-label={`${report.title} 대상 화면 바로가기`}>대상 화면</a>}
        <button type="button" className="button button-outline" onClick={() => setSelected(report)}>결과 보기</button>
      </div>
    </li>;
    })}</ul>
    <Pagination page={page} count={Math.ceil(reports.length / perPage)} label="내 신고 페이지" onChange={setPage} />
    {selected && <BoardDialog label="내 신고 내역" title={`${selected.category} · ${selected.title}`} postId={selected.id} onClose={() => setSelected(null)}
      badge={<span className="board-category">{selected.result ? '처리 완료' : '접수'}</span>} meta={[['접수 번호', selected.id], ['접수일', <BoardDate value={selected.date} />]]}>
      <section className="report-detail-card" aria-label="내가 제출한 신고">
        <div className="report-list-heading">
          <h4>내가 제출한 신고</h4>
          {reportTargetHref(selected) && <a className="button button-outline" href={reportTargetHref(selected)}>대상 화면 바로가기</a>}
        </div>
        {selected.location && <p className="board-note">{selected.target}</p>}
        <p>{selected.reason}</p>
        <ReportAttachments report={selected} />
      </section>
      <section className="report-detail-card report-operator-card" aria-label="운영팀 처리 결과">
        <h4>운영팀 처리 결과</h4>
        {selected.result ? <><span className="board-category">{selected.result.action}</span><p>{selected.result.reason}</p></> : <p>운영팀이 확인 중이에요.</p>}
      </section>
    </BoardDialog>}
    {formOpen && <ReportForm nickname={nickname} onClose={() => setFormOpen(false)} onSubmit={(report) => {
      setFormOpen(false);
      setPage(0);
      setNotice(`신고를 접수했어요. 접수 번호 ${report.id}`);
    }} />}
  </section>;
}

export function WithdrawAccount({ onClose }) {
  const [password, setPassword] = useState('');
  const [confirmed, setConfirmed] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [complete, setComplete] = useState(false);
  const input = useRef(null);

  async function submit(event) {
    event.preventDefault();
    const role = getDemoRole();
    if (busy || !confirmed || !role) return;
    setBusy(true);
    try {
      if (!(await verifyDemoPassword(password, role))) {
        setError('현재 비밀번호를 다시 확인해 주세요.');
        input.current?.focus();
        return;
      }
      if (getDemoRole() !== role) throw new Error('로그인 상태를 다시 확인해 주세요.');
      updateModerationMember(demoIdentity(role).username, 'withdrawn', '회원 본인 탈퇴');
      endDemoSession();
      setComplete(true);
    } catch (failure) {
      setError(failure.message);
    } finally {
      setBusy(false);
    }
  }

  return <Dialog title="회원탈퇴" icon="lock" onClose={complete ? () => location.assign('/') : onClose}>
    {complete ? <>
      <p role="status">체험 계정 탈퇴를 완료했어요.</p>
      <a className="button button-dark" href="/">홈으로 돌아가기</a>
    </> : <form className="account-form" onSubmit={submit}>
      <p className="dialog-message">정식 서비스에서 탈퇴하면 계정과 내 미니홈피를 복구할 수 없어요. 체험에서는 이 브라우저의 체험 계정을 탈퇴 상태로 바꾸고 로그아웃합니다.</p>
      <AccountField ref={input} name="withdraw-password" title="현재 비밀번호" password autoComplete="current-password" required
        value={password} onChange={(event) => { setPassword(event.target.value); setError(''); }} error={error} />
      <label className="account-consent"><input type="checkbox" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} /> 탈퇴 후 계정을 사용할 수 없음을 확인했어요.</label>
      <div className="store-actions">
        <button className="button button-outline" type="button" onClick={onClose}>취소</button>
        <button className="button button-dark" type="submit" disabled={!confirmed || busy}>회원탈퇴 확인</button>
      </div>
    </form>}
  </Dialog>;
}
