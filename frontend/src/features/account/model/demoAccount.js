import { demoMemberStatus } from '../../support/model/demoModeration';
import { demoAccount, demoIdentity, demoSessionKey, legacySessionKey, readDemoSessionRole } from './demoIdentity';

export { demoAccount, demoAdmin, demoIdentity } from './demoIdentity';
export const providers = [
  { id: 'kakao', name: '카카오' },
  { id: 'google', name: '구글' },
  { id: 'naver', name: '네이버' },
];
export const sessionKey = demoSessionKey;
const linksKey = 'mapledew.demo-account-links';
const profileKey = 'mapledew.demo-member-profile';

export function demoStorageKey(base, role = getDemoRole()) {
  return role === 'admin' ? `${base}.admin` : base;
}

export function readDemoProfile(role = getDemoRole()) {
  const { nickname } = demoIdentity(role) ?? demoAccount;
  try {
    return { nickname, ...JSON.parse(localStorage.getItem(demoStorageKey(profileKey, role))) };
  } catch {
    return { nickname };
  }
}

async function passwordDigest(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({
    name: 'PBKDF2', hash: 'SHA-256', salt: new Uint8Array(salt), iterations: 600000,
  }, key, 256);
  return Array.from(new Uint8Array(bits));
}

export async function verifyDemoPassword(password, role = getDemoRole()) {
  const { credential } = readDemoProfile(role);
  if (!credential) return password === demoIdentity(role)?.password;
  const candidate = await passwordDigest(password, credential.salt);
  return candidate.every((byte, index) => byte === credential.hash[index]);
}

export function saveDemoNickname(nickname) {
  if (!hasDemoSession()) throw new Error('로그인 후 이용해 주세요.');
  localStorage.setItem(demoStorageKey(profileKey), JSON.stringify({ ...readDemoProfile(), nickname }));
  return nickname;
}

export async function changeDemoPassword(current, password) {
  const role = getDemoRole();
  if (!role || !(await verifyDemoPassword(current, role))) throw new Error('현재 비밀번호를 다시 확인해 주세요.');
  await saveDemoCredential(password, () => role === getDemoRole(), role);
}

export async function saveDemoCredential(password, canSave, role = 'member') {
  const salt = Array.from(crypto.getRandomValues(new Uint8Array(16)));
  const hash = await passwordDigest(password, salt);
  if (!canSave()) throw new Error('인증이 만료됐어요. 다시 확인해 주세요.');
  localStorage.setItem(demoStorageKey(profileKey, role), JSON.stringify({ ...readDemoProfile(role), credential: { salt, hash } }));
}

// 일반 탭과 설치된 앱 창에서 같은 예시 세션을 확인한다.
export function getDemoRole() {
  const role = readDemoSessionRole();
  return role && demoMemberStatus(demoIdentity(role).username) === 'active' ? role : null;
}

export function hasDemoSession() {
  return Boolean(getDemoRole());
}

// 예시 세션만 저장하며 폼 입력값은 저장하지 않는다.
export function beginDemoSession(role = 'member') {
  if (demoMemberStatus(demoIdentity(role).username) !== 'active') throw new Error('이용이 제한된 체험 계정이에요.');
  localStorage.setItem(sessionKey, role === 'admin' ? 'admin' : 'active');
  sessionStorage.removeItem(legacySessionKey);
}

// 이전 탭 전용 예시 세션을 설치 앱에서도 사용할 수 있게 이전한다.
export function migrateDemoSession() {
  try {
    if (sessionStorage.getItem(legacySessionKey) === 'active' && readDemoSessionRole() !== 'admin') beginDemoSession();
  } catch {
    // 기존 탭에 있던 예시 상태는 계속 읽을 수 있다.
  }
}

// 설치 앱과 웹이 공유하는 예시 세션을 종료한다.
export function endDemoSession() {
  localStorage.removeItem(sessionKey);
  sessionStorage.removeItem(legacySessionKey);
}

// 가상 소셜 계정의 연결 상태를 불러온다.
export function getDemoLinks() {
  try {
    return (JSON.parse(localStorage.getItem(demoStorageKey(linksKey))) ?? []).filter((id) => providers.some((provider) => provider.id === id));
  } catch {
    return [];
  }
}

// 확인한 가상 계정의 연결 또는 해제를 저장한다.
export function saveDemoLink(providerId, connected) {
  if (!hasDemoSession()) throw new Error('로그인 후 이용해 주세요.');
  const links = getDemoLinks().filter((id) => id !== providerId);
  if (connected) links.push(providerId);
  localStorage.setItem(demoStorageKey(linksKey), JSON.stringify(links));
  return links;
}

