import { homeSkins } from '../../minihome/model/homeDemoContent';
import { operationsRecords } from '../../support/model/demoOperations';

export const decorCategories = ['미니룸', '아바타', '미니홈피'];
export const rentalDays = [1, 7, 15, 30];
export const currencyNames = { dew: '이슬', maple: '단풍' };
const premiumSkinIds = new Set(homeSkins.filter(({ premium }) => premium).map(({ id }) => id));

export function isPremiumSkinProduct(id) {
  return premiumSkinIds.has(id);
}

const priceBands = {
  small: { dew: 180, maple: 18, rental: [5, 25, 50, 90] },
  standard: { dew: 360, maple: 36, rental: [10, 50, 95, 170] },
  premium: { maple: 60 },
  skin: { maple: 120 },
  bundle: { maple: 170 },
};

const products = {
  '미니룸': [
    ['oak-desk', '햇살 오크 책상', '가구', 'standard'],
    ['mushroom-lamp', '버섯 탁상 조명', '조명', 'small'],
    ['sage-wallpaper', '세이지 줄무늬 벽지', '벽지', 'small'],
    ['honey-floor', '허니 우드 마루', '바닥', 'small'],
    ['green-sofa', '연두 벨벳 소파', '가구', 'standard'],
    ['pink-chair', '딸기우유 의자', '가구', 'standard'],
    ['oak-bookcase', '오크 서재 책장', '가구', 'standard'],
    ['cloud-bed', '구름 이불 침대', '가구', 'standard'],
    ['peach-lamp', '복숭아 플로어 램프', '조명', 'small'],
    ['brass-lamp', '황동 펜던트 조명', '조명', 'small'],
    ['sky-wallpaper', '하늘 산책 벽지', '벽지', 'small'],
    ['floral-wallpaper', '장미 정원 벽지', '벽지', 'small'],
    ['white-floor', '화이트 파케 마루', '바닥', 'small'],
    ['terrazzo-floor', '민트 테라조 바닥', '바닥', 'small'],
    ['blue-rug', '파란 동그라미 러그', '소품', 'small'],
    ['monstera', '작은 몬스테라', '소품', 'small'],
    ['sunset-window', '산 너머 노을', '창밖 풍경', 'premium'],
    ['rain-window', '비 내리는 도시', '창밖 풍경', 'premium'],
    ['park-window', '꽃이 핀 공원', '창밖 풍경', 'premium'],
    ['coast-window', '푸른 바닷가', '창밖 풍경', 'premium'],
    ['sleepy-cat', '햇살 고양이', '반려동물', 'premium'],
    ['lop-rabbit', '바구니 토끼', '반려동물', 'premium'],
    ['sleepy-dog', '낮잠 강아지', '반려동물', 'premium'],
    ['snack-hamster', '간식 먹는 햄스터', '반려동물', 'premium'],
    ['star-room', '별을 보는 방', '꾸미기 세트', 'bundle', ['보라 밤 벽지', '남색 마루', '침대', '망원경']],
    ['cafe-room', '비 오는 날의 카페', '꾸미기 세트', 'bundle', ['크림 벽지', '헤링본 바닥', '소파', '카페 테이블', '스탠드']],
    ['moon-room', '달빛 관측실', '꾸미기 세트', 'bundle', ['달빛 벽지', '밤하늘 바닥', '관측 가구']],
    ['city-room', '네온이 켜지는 저녁', '꾸미기 세트', 'bundle', ['도시 야경 벽지', '침대', '네온 조명']],
    ['studio-room', '라일락 작업실', '꾸미기 세트', 'bundle', ['라일락 벽지', '이젤', '스툴', '화구']],
    ['forest-room', '숲속 오두막', '꾸미기 세트', 'bundle', ['체크 벽지', '밝은 마루', '원목 가구']],
    ['piano-room', '봄날의 음악실', '꾸미기 세트', 'bundle', ['봄빛 벽지', '화이트 피아노', '화분']],
  ],
  '아바타': [
    ['wavy-bob', '밤색 웨이브 단발', '헤어', 'standard'],
    ['fluffy-hair', '가벼운 흑발 숏컷', '헤어', 'standard'],
    ['braided-hair', '밤색 땋은 머리', '헤어', 'standard'],
    ['pixie-hair', '초코 픽시컷', '헤어', 'standard'],
    ['mint-cardigan', '민트 니트 카디건', '의상', 'standard'],
    ['ivory-sweater', '아이보리 오버핏 니트', '의상', 'standard'],
    ['denim-jacket', '하늘색 데님 재킷', '의상', 'standard'],
    ['pleated-skirt', '크림 주름치마', '의상', 'standard'],
    ['olive-trousers', '올리브 코듀로이 팬츠', '의상', 'standard'],
    ['cream-sneakers', '크림 레트로 운동화', '신발', 'small'],
    ['red-sneakers', '단풍색 캔버스화', '신발', 'small'],
    ['black-loafers', '검정 레트로 로퍼', '신발', 'small'],
    ['hiking-boots', '가을 산책 부츠', '신발', 'small'],
    ['sailor-outfit', '라벤더 세일러 룩', '테마 의상', 'premium'],
    ['velvet-dress', '자두 벨벳 드레스', '테마 의상', 'premium'],
    ['midnight-suit', '미드나잇 블루 슈트', '테마 의상', 'premium'],
    ['crescent-bag', '은빛 초승달 가방', '소품', 'premium'],
    ['cat-hat', '크림 고양이 모자', '소품', 'premium'],
    ['gold-glasses', '금빛 원형 안경', '소품', 'premium'],
    ['star-hairclip', '푸른 별 머리핀', '소품', 'premium'],
    ['peace-pose', '브이 인사', '포즈', 'premium'],
    ['bow-pose', '고개 숙여 인사', '포즈', 'premium'],
    ['wave-pose', '손 흔들어 인사', '포즈', 'premium'],
  ],
  '미니홈피': [
    ['heart-frame', '하트 모서리 프레임', '프로필 프레임', 'small'],
    ['oval-frame', '크림 물결 프레임', '프로필 프레임', 'small'],
    ['mint-frame', '민트 나뭇잎 프레임', '프로필 프레임', 'small'],
    ['album-frame', '모눈 노트 프레임', '프로필 프레임', 'small'],
    ['daisy-stickers', '데이지 방명록 스티커', '방명록 스티커', 'small'],
    ['bunny-stickers', '토끼와 당근 스티커', '방명록 스티커', 'small'],
    ['cloud-stickers', '구름 무지개 스티커', '방명록 스티커', 'small'],
    ['mail-stickers', '밤에 보낸 편지 스티커', '방명록 스티커', 'small'],
    ['star-frame', '별빛 유리 프레임', '프로필 프레임', 'premium'],
    ['pearl-frame', '보랏빛 진주 프레임', '프로필 프레임', 'premium'],
    ['glow-frame', '노을 반짝임 프레임', '프로필 프레임', 'premium'],
    ['notebook-font', '작은 노트 글꼴', '글꼴', 'premium'],
    ['pen-font', '편지 펜촉 글꼴', '글꼴', 'premium'],
    ['pixel-font', '픽셀 추억 글꼴', '글꼴', 'premium'],
  ],
};

export const decorCatalog = [
  ...Object.entries(products).flatMap(([category, items]) => items.map(([id, name, type, band, contents]) => ({
    id, name, category, type, prices: priceBands[band], contents,
    art: `/media/shop/${id}.webp`,
  }))),
  ...homeSkins.filter((item) => item.premium).map((skin) => ({
    id: skin.id, name: skin.label, category: '미니홈피', type: '스킨', prices: priceBands.skin, art: skin.preview,
  })),
];

export function decorPrice(item, currency, days) {
  if (isPremiumSkinProduct(item.id) && (currency !== 'maple' || days != null)) return undefined;
  return days ? (currency === 'dew' ? item.prices.rental?.[rentalDays.indexOf(days)] : undefined) : item.prices[currency];
}

export function getDecorCatalog(snapshot) {
  return operationsRecords('products', decorCatalog, snapshot).map((item) => isPremiumSkinProduct(item.id)
    ? { ...item, category: '미니홈피', type: '스킨', prices: { maple: item.prices.maple } }
    : item);
}
