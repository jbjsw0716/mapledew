import { useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { demoHomes } from '../../minihome/model/demoHomes';
import { reportSections, submitDemoReport } from '../../support/model/demoModeration';
import { reportAttachmentAccept, reportAttachmentLimit, reportAttachmentMaxBytes, reportAttachmentMaxMB, reportAttachmentSizeMessage } from '../../support/model/reportAttachments';

export function ReportForm({ nickname, onClose, onSubmit, origin }) {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  function addFiles(event) {
    const selected = [...event.target.files];
    event.target.value = '';
    if (files.length + selected.length > reportAttachmentLimit) {
      setError('첨부 파일은 최대 3개까지 올릴 수 있어요.');
      return;
    }
    if (selected.some((file) => !file.size || file.size > reportAttachmentMaxBytes)) {
      setError(reportAttachmentSizeMessage);
      return;
    }
    setFiles([...files, ...selected]);
    setError('');
  }

  async function save(event) {
    event.preventDefault();
    if (busy) return;
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    setBusy(true);
    setError('');
    try {
      onSubmit(await submitDemoReport({ ...fields, homeId: origin?.homeId ?? fields.homeId,
        section: origin?.section ?? fields.section, entryId: origin?.entryId, reporterName: nickname, files }));
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : '신고를 저장하지 못했어요. 다시 시도해 주세요.');
      setBusy(false);
    }
  }

  return <Dialog title="신고 접수" icon="alert" wide onClose={() => { if (!busy) onClose(); }}>
    <form className="board-form report-form" onSubmit={save}>
      <p className="board-note">체험 신고와 첨부 파일은 이 브라우저에 저장돼요. 개인정보가 담긴 자료는 가린 후 첨부해 주세요.</p>
      {origin ? <p className="board-callout">신고 대상 · {origin.description}</p> : <div className="report-target-fields">
        <label>대상 미니홈피<select name="homeId" defaultValue="" required>
          <option value="" disabled>미니홈피 선택</option>
          {demoHomes.map((home) => <option key={home.id} value={home.id}>{home.title} · {home.nickname}</option>)}
        </select></label>
        <label>대상 메뉴<select name="section" defaultValue="" required>
          <option value="" disabled>메뉴 선택</option>
          {Object.entries(reportSections).map(([id, label]) => <option key={id} value={id}>{label}</option>)}
        </select></label>
      </div>}
      <label>신고 제목<input name="title" defaultValue={origin?.title} required maxLength={80} placeholder="게시물 제목이나 화면 위치를 적어 주세요" /></label>
      <label>신고 내용<textarea name="reason" required maxLength={2000} rows={4} /></label>
      <label>첨부 파일 <span className="board-note" id="report-file-help">JPG·PNG·WEBP·PDF · 최대 {reportAttachmentLimit}개 · 파일당 {reportAttachmentMaxMB}MB</span>
        <input type="file" accept={reportAttachmentAccept} multiple disabled={busy} aria-describedby="report-file-help" onChange={addFiles} />
      </label>
      {files.length > 0 && <ul className="report-file-selection">{files.map((file, index) => <li key={`${file.name}-${index}`}>
        <span>{file.name}</span><button type="button" className="button button-outline" disabled={busy} aria-label={`${file.name} 제거`}
          onClick={() => { setFiles(files.filter((_, item) => item !== index)); setError(''); }}>제거</button>
      </li>)}</ul>}
      {error && <p className="board-error" role="alert">{error}</p>}
      <button type="submit" className="button button-dark" disabled={busy}>{busy ? '저장 중' : '신고 접수'}</button>
    </form>
  </Dialog>;
}
