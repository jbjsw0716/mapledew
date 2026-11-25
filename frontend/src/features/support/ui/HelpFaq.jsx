import { useState } from 'react';
import { Pagination } from '../../../shared/ui/Pagination';
import { boardPageSize } from '../../../shared/ui/BoardArchive';
import { faqGroups } from '../model/supportContent';

export function HelpFaq() {
  const [group, setGroup] = useState(Object.keys(faqGroups)[0]);
  const [page, setPage] = useState(0);
  const questions = faqGroups[group];
  const total = Math.ceil(questions.length / boardPageSize);
  return <section className="service-info-panel faq-panel" aria-labelledby="faq-title">
      <h2 id="faq-title">자주 묻는 질문</h2>
      <div className="faq-tabs" role="group" aria-label="질문 분류">
        {Object.keys(faqGroups).map((name) => <button key={name} className="button button-outline" type="button"
          aria-pressed={group === name} onClick={() => { setGroup(name); setPage(0); }}>{name}</button>)}
      </div>
      <p className="board-note board-results" role="status">{group} {questions.length}건 · {page + 1}/{total}페이지</p>
      {questions.slice(page * boardPageSize, (page + 1) * boardPageSize).map(([question, answer]) => (
        <details key={question}><summary>{question}</summary><p>{answer}</p></details>
      ))}
      <Pagination page={page} count={total} label="자주 묻는 질문 페이지" onChange={setPage} />
    </section>;
}
