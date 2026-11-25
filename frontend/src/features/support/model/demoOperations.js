import { getDemoRole } from '../../account/model/demoAccount';
import { demoAdmin } from '../../account/model/demoIdentity';

const storageKey = 'mapledew.demo-operations-v1';
const changeEvent = 'mapledew:operations';
export const opsSections = {
  products: { title: '상품 관리', subject: '상품', active: '판매 중', inactive: '판매 중지' },
  notices: { title: '공지 관리', subject: '공지', active: '게시 중', inactive: '비공개' },
  stories: { title: '소식 관리', subject: '소식', active: '게시 중', inactive: '비공개' },
};

export function operationsSnapshot() {
  try { return localStorage.getItem(storageKey); } catch { return null; }
}

export function subscribeToOperations(notify) {
  function onStorage(event) {
    if (event.key === storageKey || event.key === null) notify();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', notify);
  window.addEventListener(changeEvent, notify);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', notify);
    window.removeEventListener(changeEvent, notify);
  };
}

function readOperations(snapshot = operationsSnapshot()) {
  try { return JSON.parse(snapshot) ?? {}; } catch { return {}; }
}

export function operationsRecords(section, original, snapshot) {
  const changes = readOperations(snapshot)[section]?.records ?? {};
  const initial = original.map((record) => changes[record.id] ?? { ...record, state: 'active' });
  const originalIds = new Set(original.map(({ id }) => id));
  const added = Object.values(changes).filter(({ id }) => !originalIds.has(id));
  const combined = [...added.reverse(), ...initial];
  return section === 'products' ? combined : combined.sort((a, b) => b.date.localeCompare(a.date));
}

export function operationHistory(section, snapshot) {
  return readOperations(snapshot)[section]?.history ?? [];
}

export function saveOperations(section, updated, action) {
  if (getDemoRole() !== 'admin') throw new Error('운영자 계정으로 다시 로그인해 주세요.');
  const all = readOperations();
  const { records = {}, history = [] } = all[section] ?? {};
  const now = new Date().toISOString();
  const changes = updated.map((record) => ({
    id: crypto.randomUUID(), name: record.name ?? record.title, action, actor: demoAdmin.nickname, date: now,
  }));
  localStorage.setItem(storageKey, JSON.stringify({ ...all, [section]: {
    records: { ...records, ...Object.fromEntries(updated.map((record) => [record.id, record])) },
    history: [...changes, ...history],
  } }));
  window.dispatchEvent(new Event(changeEvent));
}
