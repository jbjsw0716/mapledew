export const demoConversations = [
  { id: 'moon', label: '달콩', kind: '1:1', preview: '사진첩 봤어!', messages: [{ text: '사진첩 봤어! 그날 날씨가 정말 좋았지.', sender: '달콩' }, { text: '다음에 또 같이 가자 ☺', sender: '나' }] },
  { id: 'weekend', label: '주말 산책 모임', kind: '그룹', preview: '이번엔 어디로 갈까?', unread: true, messages: [{ text: '이번엔 어디로 갈까?', sender: '가람' }, { text: '벚꽃 산책길 어때?', sender: '여름' }] },
];

const storagePrefix = 'mapledew.demo-chat-read.';
const readEvent = 'mapledew:demo-chat-read';

function chatSnapshot(homeId) {
  try { return localStorage.getItem(storagePrefix + homeId) ?? '[]'; } catch { return '[]'; }
}

function readThreads(snapshot) {
  try {
    const stored = JSON.parse(snapshot);
    return Array.isArray(stored) ? stored : [];
  } catch {
    return [];
  }
}

export function subscribeToChatReads(notify) {
  function onStorage(event) {
    if (event.key === null || event.key.startsWith(storagePrefix)) notify();
  }
  window.addEventListener('storage', onStorage);
  window.addEventListener('pageshow', notify);
  window.addEventListener(readEvent, notify);
  return () => {
    window.removeEventListener('storage', onStorage);
    window.removeEventListener('pageshow', notify);
    window.removeEventListener(readEvent, notify);
  };
}

export function unreadChatIds(homeId) {
  if (!homeId) return '';
  const read = readThreads(chatSnapshot(homeId));
  return demoConversations.filter((thread) => thread.unread && !read.includes(thread.id)).map(({ id }) => id).join(' ');
}

export function markChatRead(homeId, threadId) {
  if (!homeId || !demoConversations.some(({ id, unread }) => id === threadId && unread)) return;
  const read = readThreads(chatSnapshot(homeId));
  if (read.includes(threadId)) return;
  try {
    localStorage.setItem(storagePrefix + homeId, JSON.stringify([...read, threadId]));
    window.dispatchEvent(new Event(readEvent));
  } catch {
    // 브라우저가 저장을 허용하지 않으면 기존 읽음 상태를 유지한다.
  }
}
