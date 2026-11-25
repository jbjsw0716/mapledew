export const homeSections = [
  { id: 'home', label: '홈', icon: 'home' },
  { id: 'profile', label: '프로필', icon: 'profile' },
  { id: 'diary', label: '다이어리', icon: 'diary' },
  { id: 'photo', label: '사진첩', icon: 'photo' },
  { id: 'guest', label: '방명록', icon: 'chat' },
  { id: 'jukebox', label: '주크박스', icon: 'music' },
  { id: 'game', label: '게임', icon: 'game' },
  { id: 'chat', label: '채팅', icon: 'chat' },
  { id: 'wave', label: '파도타기', icon: 'arrow' },
];

// 회원 홈피와 선택한 메뉴의 직접 접속 주소를 만든다.
export function homePath(id, section = 'home') {
  const slug = id === 'demo-member' ? 'app' : encodeURIComponent(id);
  return `/minihome/${slug}${section === 'home' ? '' : `/${section}`}`;
}

export function guestEntryAnchor(entryId) {
  return `guest-entry-${entryId}`;
}
