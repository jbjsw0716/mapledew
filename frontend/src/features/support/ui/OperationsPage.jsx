import { useState } from 'react';
import { BoardDate } from '../../../shared/ui/BoardDialog';
import { Dialog } from '../../../shared/ui/Dialog';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import { PageFilters, useFilterDraft } from '../../../shared/ui/PageFilters';
import { Pagination } from '../../../shared/ui/Pagination';
import { AdminNavigation } from './AdminPage';
import { OperationsEditor } from './OperationsEditor';
import { operationHistory, opsSections, saveOperations } from '../model/demoOperations';

const recordsPerPage = 8;
const titleOf = (item) => item.name ?? item.title;
const publicLinks = { products: '/shop/maple', notices: '/notices', stories: '/stories' };

export function OperationsPage({ section, records, snapshot }) {
  const settings = opsSections[section];
  const states = { active: settings.active, inactive: settings.inactive, deleted: '삭제됨' };
  const filters = useFilterDraft({ query: '', state: '' });
  const [page, setPage] = useState(0);
  const [historyPage, setHistoryPage] = useState(0);
  const [checked, setChecked] = useState(new Set());
  const [editor, setEditor] = useState(null);
  const [preview, setPreview] = useState(null);
  const [action, setAction] = useState('');
  const [confirmation, setConfirmation] = useState(null);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const query = filters.applied.query.trim().toLocaleLowerCase('ko-KR');
  const matches = records.filter((item) =>
    (!filters.applied.state || filters.applied.state === item.state) &&
    `${titleOf(item)} ${item.category} ${item.type ?? ''}`.toLocaleLowerCase('ko-KR').includes(query));
  const pageCount = Math.ceil(matches.length / recordsPerPage);
  const current = Math.max(0, Math.min(page, pageCount - 1));
  const shown = matches.slice(current * recordsPerPage, (current + 1) * recordsPerPage);
  const history = operationHistory(section, snapshot);
  const actions = { active: settings.active, inactive: settings.inactive, deleted: '삭제', restore: `${settings.inactive}로 복원` };

  function changeSelection(items, select) {
    setChecked((previous) => {
      const next = new Set(previous);
      for (const item of items) select ? next.add(item.id) : next.delete(item.id);
      return next;
    });
  }

  function applyFilters(reset) {
    if (reset) filters.reset();
    else filters.apply();
    setPage(0);
    setChecked(new Set());
  }

  function requestChange() {
    const selected = records.filter((item) => checked.has(item.id));
    const target = action === 'restore' ? 'inactive' : action;
    const updated = selected.filter((item) => action === 'restore' ? item.state === 'deleted' :
      item.state !== 'deleted' && item.state !== target).map((item) => ({ ...item, state: target }));
    setError('');
    if (!updated.length) {
      setNotice('선택한 항목에 적용할 수 있는 변경이 없어요.');
      return;
    }
    setConfirmation({ updated, label: actions[action], skipped: selected.length - updated.length });
  }

  function confirmChange() {
    try {
      saveOperations(section, confirmation.updated, confirmation.label);
      setNotice(`${confirmation.updated.length}건의 상태를 변경했어요.`);
      setChecked(new Set());
      setAction('');
      setHistoryPage(0);
      setConfirmation(null);
    } catch (failure) { setError(failure.message); }
  }

  return <section className="service-info container admin-page operations-page">
    <OfficialBanner title={settings.title} eyebrow="MapleDew 운영" art="account" icon="policy"
      description="항목을 등록하고 공개 상태와 최근 변경 이력을 확인하세요." />
    <AdminNavigation />
    <PageFilters label={`${settings.subject} 검색 및 필터`} onApply={() => applyFilters(false)} onReset={() => applyFilters(true)}
      controls={<div className="filter-fields">
        <label>검색어<input type="search" value={filters.draft.query} onChange={(event) => filters.edit({ query: event.target.value })} /></label>
        <label>상태<select value={filters.draft.state} onChange={(event) => filters.edit({ state: event.target.value })}>
          <option value="">전체 상태</option>
          {Object.entries(states).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </div>}>
      <section className="service-info-panel" aria-label={`${settings.subject} 목록`}>
        <header className="operations-toolbar">
          <h2>{settings.subject} 목록</h2>
          <a href={publicLinks[section]} className="button button-outline">고객 화면</a>
          <button type="button" className="button button-dark" onClick={() => setEditor({})}>{settings.subject} 등록</button>
        </header>
        <div className="operations-toolbar operations-bulk">
          <label className="operations-check"><input type="checkbox" checked={shown.length > 0 && shown.every((item) => checked.has(item.id))}
            disabled={!shown.length} onChange={(event) => changeSelection(shown, event.target.checked)} /> 이 페이지 선택</label>
          <span>{checked.size}건 선택</span>
          <select aria-label="일괄 상태 변경" value={action} onChange={(event) => setAction(event.target.value)}>
            <option value="">상태 변경 선택</option>
            {Object.entries(actions).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
          </select>
          <button type="button" className="button button-outline" disabled={!checked.size || !action} onClick={requestChange}>적용</button>
        </div>
        {notice && <p role="status" className="shop-notice">{notice}</p>}
        <p className="board-note">검색 결과 {matches.length}건</p>
        <ul className="commerce-rows admin-records operations-records">
          {shown.map((item) => <li key={item.id}>
            <label className="operations-check"><input type="checkbox" aria-label={`${titleOf(item)} 선택`} checked={checked.has(item.id)}
              onChange={(event) => changeSelection([item], event.target.checked)} /></label>
            {item.art && <img className="operations-art" src={item.art} width="48" height="48" alt="" />}
            <div className="admin-record-copy"><strong>{titleOf(item)}</strong><small>{item.category}{item.type && ` · ${item.type}`}</small></div>
            <div className="admin-record-actions">
              <span className="board-category">{states[item.state]}</span>
              <button type="button" className="button button-outline" onClick={() => setPreview(item)}>미리보기<span className="visually-hidden"> {titleOf(item)}</span></button>
              {item.state !== 'deleted' && <button type="button" className="button button-outline" onClick={() => setEditor({ record: item })}>수정<span className="visually-hidden"> {titleOf(item)}</span></button>}
            </div>
          </li>)}
        </ul>
        {!matches.length && <p className="empty-state">검색 조건에 맞는 항목이 없어요.</p>}
        <Pagination page={current} count={pageCount} label="운영 목록 페이지" onChange={setPage} />
      </section>
    </PageFilters>
    <section className="service-info-panel operations-history">
      <h2>변경 이력</h2>
      {!history.length && <p className="board-note">아직 기록된 변경이 없어요.</p>}
      <ul className="commerce-rows admin-records">{history.slice(historyPage * recordsPerPage, (historyPage + 1) * recordsPerPage).map((entry) => <li key={entry.id}>
        <div className="admin-record-copy"><strong>{entry.name}</strong><small>{entry.actor} · <BoardDate value={entry.date} /></small></div><span>{entry.action}</span>
      </li>)}</ul>
      <Pagination page={historyPage} count={Math.ceil(history.length / recordsPerPage)} label="변경 이력 페이지" onChange={setHistoryPage} />
    </section>
    {editor && <OperationsEditor section={section} record={editor.record} onClose={() => setEditor(null)} onSaved={() => {
      setNotice('저장했어요.');
      setHistoryPage(0);
    }} />}
    {preview && <Dialog title={titleOf(preview)} onClose={() => setPreview(null)} wide>
      <p className="board-note">{preview.category} · {states[preview.state]}</p>
      {preview.art ? <>
        <img className="operations-art" src={preview.art} alt="" width="180" height="180" />
        <p>단풍 {preview.prices.maple}개{preview.prices.dew && ` · 이슬 ${preview.prices.dew}개`}</p>
        {preview.contents?.length > 0 && <p>{preview.contents.join(' · ')}</p>}
      </> : <div className="operations-preview"><strong>{preview.summary}</strong><p>{preview.body}</p></div>}
    </Dialog>}
    {confirmation && <Dialog title="상태 변경 확인" onClose={() => setConfirmation(null)}>
      <p>{confirmation.updated.length}건에 ‘{confirmation.label}’ 상태를 적용할까요?</p>
      {confirmation.skipped > 0 && <p>{confirmation.skipped}건은 이미 같은 상태이거나 변경 대상이 아니에요.</p>}
      {error && <p role="alert" className="shop-error">{error}</p>}
      <div className="operations-actions">
        <button type="button" className="button button-outline" onClick={() => setConfirmation(null)}>취소</button>
        <button type="button" className="button button-dark" onClick={confirmChange}>변경 확정</button>
      </div>
    </Dialog>}
  </section>;
}
