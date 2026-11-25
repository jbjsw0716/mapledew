import { demoTracks } from '../../jukebox/model/demoTracks';
import { demoHomes, popularDemoHomes, recommendedDemoHomes } from './demoHomes';

export const defaultPortrait = '/media/profile-portrait.webp';
const everydayPortraitCount = 18;
const portraits = new Map([
  ...popularDemoHomes.map((home, index) => [home.id, `/media/profiles/editorial-${index + 1}.webp`]),
  ...recommendedDemoHomes.map((home, index) => [home.id, `/media/profiles/everyday-${(index % everydayPortraitCount) + 1}.webp`]),
]);

// 파도타기 카드와 실제 홈피에서 같은 예시 인물 사진을 사용한다.
export function demoPortrait(homeId) {
  if (homeId === 'demo-member') return '/media/cozy-default-avatar.webp';
  return portraits.get(homeId) ?? defaultPortrait;
}

export const defaultSkinId = 'cozy-default';
export const homeSkins = [
  { id: defaultSkinId, label: '포근한 메이플듀' },
  { id: 'neon-night', label: '네온 미니홈피', preview: '/media/neon-night-skyline.webp', premium: true },
  { id: 'illustrated-diary', label: '일러스트 다이어리 미니홈피', preview: '/media/illustrated-diary-background.webp', premium: true },
  { id: 'scrapbook', label: '보랏빛 스크랩북' },
  { id: 'peach', label: '살구색 편지지' },
  { id: 'mint', label: '민트 모눈종이' },
];

const demoSkinByHomeId = new Map([
  ['moon', 'neon-night'],
  ['garam', 'illustrated-diary'],
]);

export function resolveHomeSkin(id) {
  return homeSkins.find((skin) => skin.id === id) ?? homeSkins[0];
}

export const roomFurniture = { sofa: '소파', desk: '책상', plant: '화분', lamp: '스탠드', rug: '러그' };
export const defaultRoom = { palette: 'rose', slots: ['plant', 'desk', 'lamp', 'sofa', 'rug', ''] };

export const albumPhotos = [
  { id: 'bus', title: '막차를 기다리며', source: '/media/album-bus.webp', date: '2026-11-15' },
  { id: 'cafe', title: '두 잔의 아이스티', source: '/media/album-cafe.webp', date: '2026-11-12' },
  { id: 'sunset', title: '우리 동네 저녁빛', source: '/media/album-sunset.webp', date: '2026-11-08' },
  { id: 'spring', title: '벚꽃이 피던 길', source: '/media/album-spring.webp', date: '2026-04-11' },
];

export const diarySamples = [
  { date: '2026-11-15', title: '창문을 열어 둔 오후', content: '바람 소리를 들으며 오랜만에 책상 앞에 앉았다.' },
  { date: '2026-11-12', title: '집에 가는 길', content: '버스를 한 정거장 일찍 내려서 골목을 걸었다.' },
  { date: '2026-11-08', title: '오래된 사진 폴더', content: '작은 디카로 찍은 사진들을 한 장씩 다시 열어 봤다.' },
  { date: '2026-10-29', title: '노래 한 곡', content: '오늘의 기분과 꼭 닮은 노래를 찾아서 기록해 둔다.' },
];

export const guestSamples = [
  { name: '달콩', date: '2026-11-16', text: '다음에 또 놀러 올게!' },
  { name: '여름', date: '2026-11-14', text: '사진첩 보다가 그때 산책한 날이 생각났어.' },
  { name: '가람', date: '2026-11-12', text: '오늘도 좋은 하루 보내!' },
];

export function guestbookEntries(home, entries = readHomeSettings(home.id).guestEntries) {
  return [...entries, ...guestSamples.map((entry, index) => ({
    ...entry,
    id: `sample-${index}`,
    authorId: demoHomes.find((item) => item.nickname === entry.name)?.id,
    text: index === 0 && home.guest ? home.guest : entry.text,
    sample: true,
  }))];
}

export const samplePlaylist = demoTracks.slice(0, 6);

// 미니홈피마다 예시 설정을 분리해 현재 탭에서 읽는다.
export function readHomeSettings(homeId) {
  const skin = demoSkinByHomeId.get(homeId) ?? defaultSkinId;
  const defaults = { portrait: demoPortrait(homeId), roomLayout: defaultRoom, skin, folders: [], removedFriends: [], playlistIds: [], notes: [], guestEntries: [] };
  try {
    const saved = sessionStorage.getItem(`mapledew.home.${homeId}`);
    if (saved) {
      const settings = JSON.parse(saved);
      return { ...defaults, ...settings, skin: resolveHomeSkin(settings?.skin ?? skin).id };
    }
  } catch {
    // 저장소를 사용할 수 없을 때 기본 상태를 사용한다.
  }
  return defaults;
}

// 적용한 사진과 설정을 현재 탭에 저장한다.
export function saveHomeSettings(homeId, settings) {
  sessionStorage.setItem(`mapledew.home.${homeId}`, JSON.stringify(settings));
}
