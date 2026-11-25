const demoNames = ['노을', '구름', '산들', '이슬', '단풍', '푸름', '햇살', '새벽', '별빛', '모래', '초록', '라온', '다온', '온유', '은하', '잔별', '소담', '하루', '나무', '솔잎', '수풀', '윤달', '파랑', '해솔', '반디'];
const demoPlaces = [
  ['기록장', '하루 끝에 잊고 싶지 않은 순간을 적어요.'],
  ['산책길', '동네를 걸으며 좋아하는 풍경을 모아요.'],
  ['작은 다방', '따뜻한 차 한 잔과 어울리는 음악을 골라요.'],
  ['사진 상자', '오래된 디카로 담은 사진을 올려요.'],
];

// 검색, 순위, 파도타기에 쓸 예시 홈피에 고유 주소를 부여한다.
const extraHomes = demoPlaces.flatMap(([place, description], group) => demoNames.map((name, index) => ({
  id: `neighbor-${group * demoNames.length + index + 1}`,
  nickname: `${name}${['편지', '걸음', '찻잔', '필름'][group]}`,
  initial: name[0],
  title: `${name}의 ${place}`,
  mood: ['맑음', '고요', '설렘'][index % 3],
  description,
  theme: ['peach', 'lilac', 'mint'][group % 3],
})));

// 첫 화면과 닉네임 검색에서 사용할 공개 예시 홈피를 정의한다.
export const demoHomes = [
  {
    id: 'bom',
    nickname: '봄이',
    initial: '봄',
    title: '봄이의 작은 방',
    mood: '맑음',
    description: '좋아하는 것들을 하나씩 모으고 있어요.',
    diary: '창문을 열었더니 봄바람이 들어왔다.',
    guest: '다음에 또 놀러 올게!',
    theme: 'peach',
  },
  {
    id: 'moon',
    nickname: '달콩',
    initial: '달',
    title: '달콩의 밤 산책',
    mood: '고요',
    description: '잠들기 전에 오늘을 천천히 돌아봐요.',
    diary: '오랜만에 가로등 불빛을 따라 걸었다.',
    guest: '여긴 밤에 오면 더 좋은 곳 같아.',
    theme: 'lilac',
  },
  {
    id: 'yeoreum',
    nickname: '여름',
    initial: '여',
    title: '여름의 사진 상자',
    mood: '설렘',
    description: '산책하며 만난 풍경을 모아 두는 곳.',
    diary: '나무 사이로 빛이 쏟아지는 오후였다.',
    guest: '사진을 보니 같이 산책한 기분이야.',
    theme: 'mint',
  },
  ...[
    ['garam', '가람', '가람의 책갈피', '읽고 싶은 책을 한 장씩 모아요.', 'mint'],
    ['sora', '소라', '소라의 바다 편지', '파도 소리가 들리는 날의 기록.', 'lilac'],
    ['dami', '다미', '다미의 오후 다방', '차 한 잔과 함께 읽는 일기.', 'peach'],
    ['nari', '나리', '나리의 꽃시장', '계절마다 다른 꽃을 담아요.', 'mint'],
    ['haneul', '하늘', '하늘의 구름 지도', '매일 달라지는 하늘을 바라봐요.', 'lilac'],
    ['maru', '마루', '마루의 주말 지도', '낯선 골목을 걸으며 남긴 기록.', 'peach'],
    ['yoon', '윤슬', '윤슬의 강변 노트', '물결에 비친 빛을 모아요.', 'mint'],
    ['heesu', '희수', '희수의 창가', '창가에 앉아 쓰는 조용한 하루.', 'lilac'],
    ['danbi', '단비', '단비의 우산 가게', '비 오는 날이 기다려지는 공간.', 'peach'],
  ].map(([id, nickname, title, description, theme]) => ({
    id, nickname, title, description, theme, initial: nickname[0], mood: '맑음',
  })),
  ...extraHomes,
];

const visitByHome = new Map(demoHomes.map((home, index) => [
  home.id,
  { today: index < 12 ? 72 - index * 5 : 3 + (index * 11) % 67, total: Math.max(76, 1842 - index * 15) },
]));

// 공개 순위와 홈 화면이 같은 예시 방문 수를 사용하게 한다.
export function demoVisitStats(homeId) {
  return visitByHome.get(homeId === 'demo-member' ? 'bom' : homeId) ?? { today: 0, total: 0 };
}

export const rankedDemoHomes = [...demoHomes].sort((first, second) => demoVisitStats(second.id).today - demoVisitStats(first.id).today);
export const popularDemoHomes = rankedDemoHomes.slice(0, 12);
const popularIds = new Set(popularDemoHomes.map((home) => home.id));
export const recommendedDemoHomes = demoHomes.filter((home) => !popularIds.has(home.id));

export const memberDemoHome = {
  ...demoHomes[0],
  id: 'demo-member',
};

const adminDemoHome = { ...memberDemoHome, id: 'demo-admin', nickname: '메이플듀 운영자', title: '운영자의 작은 방' };

export function demoHomeForRole(role) {
  return role === 'admin' ? adminDemoHome : role === 'member' ? memberDemoHome : null;
}
