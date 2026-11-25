import { getDemoRole } from '../../account/model/demoAccount';

export const eventDiscussionKey = 'mapledew.demo-event-discussions';

function readDiscussions() {
  try {
    return JSON.parse(localStorage.getItem(eventDiscussionKey)) ?? {};
  } catch {
    return {};
  }
}

export function readEventDiscussion(item) {
  return readDiscussions()[item.id] ?? { membersAllowed: item.allowMemberComments, comments: [] };
}

function saveDiscussion(item, discussion) {
  localStorage.setItem(eventDiscussionKey, JSON.stringify({ ...readDiscussions(), [item.id]: discussion }));
  return discussion;
}

export function updateMemberComments(item, allowed) {
  if (getDemoRole() !== 'admin') throw new Error('운영자 계정으로 로그인해 주세요.');
  return saveDiscussion(item, { ...readEventDiscussion(item), membersAllowed: allowed });
}

export function postEventComment(item, body) {
  const role = getDemoRole();
  const discussion = readEventDiscussion(item);
  if (!role) throw new Error('로그인 후 댓글을 작성해 주세요.');
  if (role !== 'admin' && !discussion.membersAllowed) throw new Error('이 이벤트의 회원 댓글 작성이 닫혀 있어요.');
  if (!body.trim() || body.trim().length > 500) throw new Error('댓글을 1~500자로 입력해 주세요.');
  const comment = { id: crypto.randomUUID(), role, body: body.trim(), date: new Date().toISOString() };
  return saveDiscussion(item, { ...discussion, comments: [...discussion.comments, comment] });
}
