import { useEffect, useState } from 'react';
import { BoardDate } from '../../../shared/ui/BoardDialog';
import { eventDiscussionKey, postEventComment, readEventDiscussion, updateMemberComments } from '../model/eventDiscussion';

export function EventDiscussion({ item, role, onAuth }) {
  const [discussion, setDiscussion] = useState(() => readEventDiscussion(item));
  const [body, setBody] = useState('');
  const [notice, setNotice] = useState(null);
  const isAdmin = role === 'admin';

  useEffect(() => {
    function sync(event) {
      if (event.key === eventDiscussionKey) setDiscussion(readEventDiscussion(item));
    }
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, [item.id, item.allowMemberComments]);

  function changePermission(event) {
    try {
      setDiscussion(updateMemberComments(item, event.target.checked));
      setNotice({ message: '이 브라우저의 댓글 허용 설정을 저장했어요.' });
    } catch (failure) {
      setNotice({ error: true, message: failure.message });
    }
  }

  function submit(event) {
    event.preventDefault();
    try {
      setDiscussion(postEventComment(item, body));
      setBody('');
      setNotice({ message: '이 브라우저에 댓글을 저장했어요.' });
    } catch (failure) {
      setNotice({ error: true, message: failure.message });
    }
  }

  return (
    <section className="board-thread" aria-label="이벤트 댓글">
      <h4>댓글 {discussion.comments.length}</h4>
      {isAdmin && (
        <label className="board-toggle"><input type="checkbox" checked={discussion.membersAllowed} onChange={changePermission} />회원 댓글 작성 허용</label>
      )}
      {!discussion.membersAllowed && <p className="board-note">이 이벤트의 회원 댓글 작성이 닫혀 있어요.</p>}
      {discussion.comments.length ? (
        <ul>
          {discussion.comments.map((comment) => (
            <li key={comment.id}>
              <div className="board-thread-meta">
                <strong>{comment.role === 'admin' ? '메이플듀 운영팀' : '봄이'}</strong>
                {comment.role === 'admin' && <span className="board-category">운영자</span>}
                <BoardDate value={comment.date} />
              </div>
              <p>{comment.body}</p>
            </li>
          ))}
        </ul>
      ) : <p className="board-note">아직 댓글이 없어요.</p>}
      {(isAdmin || (role === 'member' && discussion.membersAllowed)) && (
        <form className="board-form" onSubmit={submit}>
          <label>댓글 작성<textarea maxLength={500} required value={body} onChange={(event) => setBody(event.target.value)} /></label>
          <p className="board-note">작성한 댓글은 이 브라우저에서 확인할 수 있어요.</p>
          <button className="button button-dark" type="submit">댓글 저장</button>
        </form>
      )}
      {!role && discussion.membersAllowed && <button className="button button-outline" type="button" onClick={onAuth}>로그인하고 댓글 쓰기</button>}
      {notice && <p className={notice.error ? 'board-error' : 'board-note'} role={notice.error ? 'alert' : 'status'}>{notice.message}</p>}
    </section>
  );
}
