import { useEffect, useState } from 'react';
import { readDemoReportFile } from '../model/demoModeration';

function FileCard({ reportId, file }) {
  const [url, setUrl] = useState('');
  const [unavailable, setUnavailable] = useState(false);

  useEffect(() => {
    let active = true;
    let objectUrl = '';
    readDemoReportFile(reportId, file.id).then((blob) => {
      if (!active) return;
      if (!blob) { setUnavailable(true); return; }
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => { if (active) setUnavailable(true); });
    return () => {
      active = false;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [reportId, file.id]);

  return <li>
    {url && file.type.startsWith('image/') && <img src={url} alt={file.name} loading="lazy" />}
    <span>{file.name}</span>
    {unavailable ? <small>파일을 불러올 수 없어요.</small> : url
      ? <a href={url} download={file.name}>다운로드<span className="visually-hidden"> {file.name}</span></a>
      : <small role="status">불러오는 중</small>}
  </li>;
}

export function ReportAttachments({ report }) {
  if (!report.attachments?.length) return null;
  return <section className="report-attachments" aria-label="신고 첨부 파일">
    <h4>첨부 파일 <span>{report.attachments.length}개</span></h4>
    <ul>{report.attachments.map((file) => <FileCard key={file.id} reportId={report.id} file={file} />)}</ul>
  </section>;
}
