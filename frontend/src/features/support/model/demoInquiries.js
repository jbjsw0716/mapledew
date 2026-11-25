import { demoIdentity, getDemoRole } from '../../account/model/demoAccount';

export const inquiryCategories = ['계정·로그인', '미니홈피', '상점·주크박스', '오류·기타'];
export const inquiryStorageKey = 'mapledew.demo-inquiries';

function readInquiries() {
  try {
    const items = JSON.parse(localStorage.getItem(inquiryStorageKey));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export function listDemoInquiries({ adminView = false } = {}) {
  const role = getDemoRole();
  if (adminView) return role === 'admin' ? readInquiries() : [];
  const identity = demoIdentity(role);
  return identity ? readInquiries().filter((item) => item.owner === identity.username) : [];
}

export function saveDemoInquiry({ category, title, body }) {
  const identity = demoIdentity(getDemoRole());
  if (!identity) throw new Error('로그인 후 문의를 작성해 주세요.');
  if (!inquiryCategories.includes(category)) throw new Error('문의 유형을 선택해 주세요.');
  if (!title.trim() || title.trim().length > 80) throw new Error('제목을 1~80자로 입력해 주세요.');
  if (!body.trim() || body.trim().length > 2000) throw new Error('문의 내용을 1~2,000자로 입력해 주세요.');
  const inquiry = { id: crypto.randomUUID(), category, title: title.trim(), body: body.trim(), owner: identity.username, date: new Date().toISOString() };
  localStorage.setItem(inquiryStorageKey, JSON.stringify([inquiry, ...readInquiries()]));
  return inquiry;
}

export function replyToDemoInquiry(id, body) {
  if (getDemoRole() !== 'admin') throw new Error('운영자 계정으로 로그인해 주세요.');
  if (!body.trim() || body.trim().length > 2000) throw new Error('답변을 1~2,000자로 입력해 주세요.');
  const items = readInquiries();
  const inquiry = items.find((item) => item.id === id);
  if (!inquiry || inquiry.reply) throw new Error('이미 답변했거나 해당 문의를 찾을 수 없어요.');
  const updated = { ...inquiry, reply: { body: body.trim(), date: new Date().toISOString() } };
  localStorage.setItem(inquiryStorageKey, JSON.stringify(items.map((item) => item.id === id ? updated : item)));
  return updated;
}
