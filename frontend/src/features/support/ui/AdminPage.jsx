import { useState } from 'react';
import { BoardDate, BoardDialog } from '../../../shared/ui/BoardDialog';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { Pagination } from '../../../shared/ui/Pagination';
import { canReviewReportMember, listModerationMembers, listModerationReports, readModeration, reportActions, reportTargetHref, resolveModerationReport,
  statusLabels, updateModerationMember } from '../model/demoModeration';
import { listDemoInquiries } from '../model/demoInquiries';
import { ReportAttachments } from './ReportAttachments';
import { demoAdmin } from '../../account/model/demoIdentity';
import './reporting.css';

const pageSize = 8;
const adminLinks = [['/admin', '관리 홈'], ['/admin/members', '회원 관리'], ['/admin/reports', '신고 관리'], ['/admin/inquiries', '1:1 문의 관리'],
  ['/admin/products', '상품 관리'], ['/admin/notices', '공지 관리'], ['/admin/stories', '소식 관리']];

export function AdminNavigation() {
  return <nav className="my-account-nav" aria-label="운영 메뉴">{adminLinks.map(([href, label]) => <a key={href}
    className="button button-outline" href={href} aria-current={location.pathname === href ? 'page' : undefined}>{label}</a>)}</nav>;
}

export function AdminPage({ type, title, role, onAuth }) {
  const [data, setData] = useState(readModeration);
  const filters = useFilterDraft({ query: '', status: '' });
  const [page, setPage] = useState(0);
  const [opened, setOpened] = useState(null);
  const [action, setAction] = useState(reportActions[0]);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const members = listModerationMembers(data);
  const reports = listModerationReports(data);
  const directory = type === 'admin-members';
  const { query, status } = filters.applied;
  const member = directory && members.find((item) => item.id === opened);
  const report = !directory && reports.find((item) => item.id === opened);
  const targetHref = report && reportTargetHref(report);
  const reporterLabel = (item) => `${item.reporterName ?? members.find(({ id }) => id === item.reporter)?.name ?? (item.reporter === demoAdmin.username ? demoAdmin.nickname : item.reporter)} (${item.reporter})`;
  const pending = reports.filter((item) => !item.result);
  const keyword = query.trim().toLocaleLowerCase('ko-KR');
  const records = directory ? members.filter((item) => (!status || item.status === status) && `${item.id} ${item.name}`.toLocaleLowerCase('ko-KR').includes(keyword)) :
    reports.filter((item) => (!status || (item.result ? 'resolved' : 'open') === status) &&
      `${item.id} ${item.category} ${item.title} ${reporterLabel(item)}`.toLocaleLowerCase('ko-KR').includes(keyword));
  const pages = Math.ceil(records.length / pageSize);
  const current = Math.max(0, Math.min(page, pages - 1));

  function open(id) {
    setOpened(id);
    setReason('');
    setAction(reportActions[0]);
    setError('');
  }

  function submit(event) {
    event.preventDefault();
    if (!reason.trim()) { setError('처리 사유를 입력해 주세요.'); return; }
    try {
      if (member) {
        const next = member.status === 'suspended' ? 'active' : 'suspended';
        setData(updateModerationMember(member.id, next, reason.trim()));
        setNotice(`${member.name} 회원의 상태를 ${statusLabels[next]}으로 변경했어요.`);
      } else {
        setData(resolveModerationReport(report.id, action, reason.trim()));
        setNotice(`${report.id} 신고의 처리 결과를 기록했어요.`);
      }
      setOpened(null);
    } catch (failure) { setError(failure.message); }
  }

  return <section className="service-info container admin-page" aria-labelledby="admin-title">
    <OfficialBanner id="admin-title" title={title} eyebrow="MapleDew 운영" art="account" icon="policy"
      description={role === 'admin' ? '회원, 신고·문의, 상점 상품과 공식 게시물을 관리하세요.' : undefined} />
    {role !== 'admin' ? <section className="service-info-panel">
      <h2>운영자 전용 화면</h2><p>운영자 계정으로 이용해 주세요.</p>
      {role ? <a className="button button-outline" href="/account">내 정보</a> :
        <button type="button" className="button button-dark" onClick={onAuth}>로그인</button>}
    </section> : <>
      <AdminNavigation />
      {notice && <p role="status" className="shop-notice">{notice}</p>}
      {type === 'admin-home' ? <section className="service-info-panel">
        <div className="admin-counters">
          <a href="/admin/members"><span>회원</span><strong>{members.length}명</strong></a>
          <a href="/admin/reports"><span>접수 신고</span><strong>{pending.length}건</strong></a>
          <a href="/admin/inquiries"><span>미답변 문의</span><strong>{listDemoInquiries({ adminView: true }).filter((item) => !item.reply).length}건</strong></a>
        </div>
        <h2>최근 접수 신고</h2>
        {!pending.length && <p>접수 대기 중인 신고가 없어요.</p>}
        <ul className="commerce-rows admin-records">{pending.slice(0, 3).map((item) => <li key={item.id}>
          <div className="admin-record-copy"><strong>{item.category} · {item.title}</strong><small>{item.id} · 신고자 {reporterLabel(item)}</small></div>
          <button className="button button-outline" type="button" onClick={() => open(item.id)}>신고 보기</button>
        </li>)}</ul>
      </section> : <PageFilters label={directory ? '회원 검색 및 필터' : '신고 검색 및 필터'} onApply={() => { filters.apply(); setPage(0); }} onReset={() => { filters.reset(); setPage(0); }}
        controls={<div className="filter-fields">
          <label>{directory ? '아이디 또는 닉네임' : '신고 번호·제목·신고자'}<input type="search" value={filters.draft.query}
            onChange={(event) => filters.edit({ query: event.target.value })} /></label>
          <label>상태<select value={filters.draft.status} onChange={(event) => filters.edit({ status: event.target.value })}>
            <option value="">전체 상태</option>
            {Object.entries(directory ? statusLabels : { open: '접수', resolved: '처리 완료' }).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select></label>
        </div>}>
        <section className="service-info-panel" aria-label={directory ? '회원 목록' : '신고 접수 목록'}>
          <p className="board-note" role="status">{records.length}건</p>
          {!records.length && <p className="empty-state">검색 조건에 맞는 항목이 없어요.</p>}
          <ul className="commerce-rows admin-records">{records.slice(current * pageSize, (current + 1) * pageSize).map((item) => <li key={item.id}>
            <div className="admin-record-copy">
              <strong>{directory ? item.name : `${item.category} · ${item.title}`}</strong>
              <small>{item.id}{!directory && <> · <BoardDate value={item.date} /></>}</small>
              {!directory && <small>신고자 {reporterLabel(item)}{item.attachments?.length ? ` · 첨부 ${item.attachments.length}개` : ''}</small>}
            </div>
            <div className="admin-record-actions">
              <span className="board-category">{directory ? statusLabels[item.status] : item.result ? '처리 완료' : '접수'}</span>
              <button className="button button-outline" type="button" onClick={() => open(item.id)}>{directory ? '회원 상세' : '신고 보기'}</button>
            </div>
          </li>)}</ul>
          <Pagination page={current} count={pages} label={directory ? '회원 목록 페이지' : '신고 목록 페이지'} onChange={setPage} />
        </section>
      </PageFilters>}
    </>}
    {role === 'admin' && member && <BoardDialog label="회원 상세" title={member.name} postId={member.id} onClose={() => setOpened(null)}
      meta={[['아이디', member.id], ['상태', statusLabels[member.status]]]}>
      {member.reason && <p>최근 변경 사유 · {member.reason}</p>}
      {member.status !== 'withdrawn' && <form className="filter-fields" onSubmit={submit}>
        <label>{member.status === 'suspended' ? '해제 사유' : '정지 사유'}<input required maxLength={500} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
        {error && <p role="alert" className="shop-error">{error}</p>}
        <button className="button button-dark" type="submit">{member.status === 'suspended' ? '정지 해제' : '이용 정지'}</button>
      </form>}
    </BoardDialog>}
    {role === 'admin' && report && <BoardDialog label="신고 상세" title={`${report.category} · ${report.title}`} postId={report.id} onClose={() => setOpened(null)}
      badge={<span className="board-category">{report.result ? '처리 완료' : '접수'}</span>}
      meta={[['접수 번호', report.id], ['신고자', reporterLabel(report)], ['등록일', <BoardDate value={report.date} />]]}>
      <section className="report-detail-card" aria-label="신고 내용">
        <div className="report-list-heading">
          <h4>신고 내용</h4>
          {targetHref && <a className="button button-outline" href={targetHref}>대상 화면 바로가기</a>}
        </div>
        <p>{report.reason}</p>
        <ReportAttachments report={report} />
      </section>
      <section className="report-detail-card" aria-label="신고 대상 콘텐츠">
        <h4>신고 대상 콘텐츠</h4>
        <p>{report.target} · {report.location ? report.category : report.private ? '비공개 · 신고 대상에 한해 열람' : '공개 예시'}</p>
        {report.content && <p>{report.content}</p>}
        {!targetHref && <p className="board-note">원본 화면 주소가 없는 예시 신고예요.</p>}
        {report.result?.action === '콘텐츠 삭제' && <p>삭제 처리된 신고 대상의 검토 기록입니다.</p>}
      </section>
      {report.result ? <section className="report-detail-card report-operator-card">
        <h4>운영팀 처리 결과</h4><span className="board-category">{report.result.action}</span><p>{report.result.reason}</p>
      </section> :
        <form className="board-form report-review-form" onSubmit={submit}>
          <label>처리 결과<select value={action} onChange={(event) => setAction(event.target.value)}>
            {reportActions.filter((label) => label !== '회원 정지' || canReviewReportMember(report, members)).map((label) => <option key={label}>{label}</option>)}
          </select></label>
          <label>처리 사유<textarea required maxLength={500} rows={5} value={reason} onChange={(event) => setReason(event.target.value)} /></label>
          {error && <p role="alert" className="shop-error">{error}</p>}
          <button className="button button-dark" type="submit">처리 확정</button>
        </form>}
    </BoardDialog>}
  </section>;
}
