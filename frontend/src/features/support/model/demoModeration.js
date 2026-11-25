import { demoHomes } from '../../minihome/model/demoHomes';
import { guestbookEntries } from '../../minihome/model/homeDemoContent';
import { guestEntryAnchor, homePath } from '../../minihome/model/homeRoutes';
import { demoAccount, demoIdentity, readDemoSessionRole } from '../../account/model/demoIdentity';
import { loadReportFile, removeReportFiles, saveReportFiles } from './reportAttachments';

export const moderationKey = 'mapledew.demo-moderation';
export const reportActions = ['조치 없음', '콘텐츠 삭제', '회원 정지'];
export const statusLabels = { active: '정상', suspended: '정지', withdrawn: '탈퇴' };
export const reportSections = { home: '미니홈피 홈', profile: '프로필', diary: '다이어리', photo: '사진첩', guest: '방명록', chat: '채팅' };

const sampleMembers = [
  { id: 'bomi', name: '봄이' },
  { id: 'namu', name: '나무', status: 'suspended', reason: '반복 광고 게시' },
  ...['여름', '달콩', '하늘', '가람', '노을', '별빛', '한솔', '은하', '잔물결', '소담', '초록', '새벽', '마루', '솜사탕', '하람']
    .map((name, index) => ({ id: `member${index + 1}`, name })),
];
const topics = [
  ['방명록', '부적절한 표현', '방명록에 방문자를 비하하는 표현이 있어 신고합니다.', '신고된 방명록에 운영정책 검토가 필요한 표현이 포함되어 있습니다.'],
  ['댓글', '반복 광고', '게시글마다 유사한 광고를 남겨 신고합니다.', '개인 거래를 유도하는 같은 내용의 댓글을 반복해 게시했습니다.'],
  ['다이어리', '개인정보 노출', '연락처가 노출되어 확인을 요청합니다.', '첨부에 타인의 연락처가 적힌 것으로 신고된 예시 게시글입니다.'],
  ['사진첩', '권리 침해', '게시된 이미지의 사용 출처 확인을 요청합니다.', '사용 권한을 확인해 달라는 요청이 접수된 예시 이미지입니다.'],
];
const sampleReports = Array.from({ length: 18 }, (_, index) => {
  const [category, title, reason, content] = topics[index % topics.length];
  return {
    id: `R-${1026 - index}`, category, title, reason, content,
    date: `2026-11-${String(23 - index).padStart(2, '0')}`,
    target: sampleMembers[(index % (sampleMembers.length - 1)) + 1].id,
    reporter: index % 2 === 0 || index === 1 ? 'bomi' : 'namu',
    private: index % 4 === 2,
    result: index === 2 ? { action: '콘텐츠 삭제', reason: '운영정책 위반으로 게시글을 숨겼습니다.' } : null,
  };
});

export function readModeration() {
  try {
    const data = JSON.parse(localStorage.getItem(moderationKey));
    return { statuses: data?.statuses ?? {}, results: data?.results ?? {}, reports: data?.reports ?? [] };
  } catch {
    return { statuses: {}, results: {}, reports: [] };
  }
}

export function listModerationMembers(data) {
  return sampleMembers.map((member) => ({ status: 'active', ...member, ...data.statuses[member.id] }));
}

export function listModerationReports(data) {
  return [...(data.reports ?? []), ...sampleReports].map((report) => ({ ...report, result: data.results[report.id] ?? report.result }));
}

export function reportTargetHref(report) {
  const { homeId, section, entryId } = report.location ?? {};
  if (!Object.hasOwn(reportSections, section) || !demoHomes.some(({ id }) => id === homeId)) return null;
  const path = homePath(homeId, section);
  return entryId ? `${path}#${encodeURIComponent(guestEntryAnchor(entryId))}` : path;
}

export function canReviewReportMember(report, members) {
  return !report.location && members.some((item) => item.id === report.target && item.status !== 'withdrawn');
}

function activeReporter() {
  const identity = demoIdentity(readDemoSessionRole());
  return identity && demoMemberStatus(identity.username) === 'active' ? identity : null;
}

export async function submitDemoReport({ homeId, section, entryId, title, reason, reporterName, files }) {
  const identity = activeReporter();
  if (!identity) throw new Error('로그인 후 신고할 수 있어요.');
  const home = demoHomes.find(({ id }) => id === homeId);
  if (!home || !Object.hasOwn(reportSections, section)) throw new Error('신고할 미니홈피와 메뉴를 선택해 주세요.');
  const guestEntry = entryId && ['home', 'guest'].includes(section) && guestbookEntries(home).find(({ id }) => id === entryId);
  if (entryId && !guestEntry) throw new Error('신고 대상 방명록 글을 확인할 수 없어요.');
  if (!title.trim() || title.trim().length > 80 || !reason.trim() || reason.trim().length > 2000) {
    throw new Error('신고 제목과 내용을 확인해 주세요.');
  }
  const attachments = await saveReportFiles(files);
  try {
    if (activeReporter()?.username !== identity.username) throw new Error('로그인 상태가 바뀌었어요. 다시 로그인해 주세요.');
    const data = readModeration();
    const number = Math.max(1026, ...data.reports.map(({ id }) => Number(id.slice(2)))) + 1;
    const report = { id: `R-${number}`, category: guestEntry ? '방명록' : reportSections[section], title: title.trim(), reason: reason.trim(),
      target: guestEntry ? `${home.title} · ${guestEntry.name} 님의 방명록` : home.title, content: guestEntry ? guestEntry.text : undefined,
      date: new Date().toISOString(), location: { homeId, section, ...(guestEntry && { entryId }) }, reporter: identity.username,
      reporterName, attachments, result: null };
    save({ ...data, reports: [report, ...data.reports] });
    return report;
  } catch (error) {
    await removeReportFiles(attachments).catch(() => {});
    throw error;
  }
}

export async function readDemoReportFile(reportId, fileId) {
  const identity = activeReporter();
  const report = listModerationReports(readModeration()).find(({ id }) => id === reportId);
  if (!report?.attachments?.some(({ id }) => id === fileId) || !identity ||
    (readDemoSessionRole() !== 'admin' && report.reporter !== identity.username)) {
    throw new Error('첨부 파일을 확인할 권한이 없어요.');
  }
  return loadReportFile(fileId);
}

export function demoMemberStatus(username = demoAccount.username) {
  return readModeration().statuses[username]?.status ?? 'active';
}

function save(data) {
  localStorage.setItem(moderationKey, JSON.stringify(data));
  return data;
}

export function updateModerationMember(id, status, reason) {
  const identity = activeReporter();
  const isWithdrawal = id === identity?.username && status === 'withdrawn';
  const isModeration = identity && readDemoSessionRole() === 'admin' && ['active', 'suspended'].includes(status);
  if ((!isWithdrawal && !isModeration) || !reason.trim()) throw new Error('처리 권한과 사유를 확인해 주세요.');
  const data = readModeration();
  const member = listModerationMembers(data).find((item) => item.id === id);
  if (!isWithdrawal && (!member || member.status === 'withdrawn')) throw new Error('이 회원의 상태를 변경할 수 없어요.');
  return save({ ...data, statuses: { ...data.statuses, [id]: { status, reason } } });
}

export function resolveModerationReport(id, action, reason) {
  if (!activeReporter() || readDemoSessionRole() !== 'admin') throw new Error('운영자 계정으로 로그인해 주세요.');
  const data = readModeration();
  const report = listModerationReports(data).find((item) => item.id === id);
  if (!report || report.result || !reportActions.includes(action) || !reason.trim()) throw new Error('신고 상태와 처리 사유를 확인해 주세요.');
  if (action === '회원 정지' && !canReviewReportMember(report, listModerationMembers(data))) throw new Error('정지할 회원을 확인할 수 없어요.');
  const statuses = action === '회원 정지' ? { ...data.statuses, [report.target]: { status: 'suspended', reason } } : data.statuses;
  return save({ ...data, statuses, results: { ...data.results, [id]: { action, reason } } });
}

