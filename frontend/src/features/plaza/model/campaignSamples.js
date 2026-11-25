const dayMs = 24 * 60 * 60 * 1000;
const koreaOffset = 9 * 60 * 60 * 1000;
const today = Math.floor((Date.now() + koreaOffset) / dayMs);

// 예시 항목의 날짜를 한국 시간의 오늘 기준으로 만든다.
function sampleDate(offset) {
  return new Date((today + offset) * dayMs).toISOString().slice(0, 10);
}

const promotionSamples = [
  ['welcome', -7, 12, '첫 미니홈피 환영 보상', '처음 미니홈피를 연 신규 회원', '가입 후 내 미니홈피를 열고 소개를 작성해요.', '환영 이슬 30개'],
  ['first-post', -3, 9, '첫 기록 남기기', '다이어리를 처음 작성하는 회원', '내 미니홈피에 첫 다이어리를 작성해요.', '활동 이슬 20개'],
  ['first-photo', -2, 16, '첫 사진첩 만들기', '사진을 처음 올리는 회원', '사진첩을 만들고 사진 한 장을 등록해요.', '활동 이슬 15개'],
  ['hello', 4, 18, '첫 방명록 인사', '방명록을 처음 작성하는 회원', '일촌의 미니홈피에 첫 방명록을 남겨요.', '활동 이슬 10개'],
  ['profile', 12, 25, '프로필 완성 주간', '프로필 사진과 소개를 처음 등록하는 회원', '프로필 사진을 적용하고 소개를 저장해요.', '활동 이슬 20개'],
  ['checkin', -23, -9, '첫 출석 체크', '처음 출석 체크를 완료한 회원', '프로모션 기간 동안 한 번 출석 체크를 해요.', '출석 이슬 10개'],
];

const eventSamples = [
  ['season-skin', -4, 14, '시즌 한정 스킨', '시즌 이벤트에 참여하는 모든 회원', '홈피 꾸미기에서 시즌 스킨을 선택해 봐요.', '단풍 편지 스킨'],
  ['recommend', -8, 7, '추천인 초대 이벤트', '초대받은 친구와 기존 회원', '친구가 가입할 때 추천인을 입력하고 첫 활동을 완료해요.', '초대한 회원과 친구에게 이슬 30개씩'],
  ['diary-week', -2, 9, '일주일 미니홈피 기록', '내 미니홈피가 있는 회원', '기간 중 서로 다른 날에 다이어리를 세 편 작성해요.', '기록 스티커'],
  ['winter-room', 5, 19, '겨울 미니룸 꾸미기', '미니룸 꾸미기에 참여하는 회원', '미니룸에 겨울 소품을 배치해요.', '눈꽃 스탠드 소품'],
  ['playlist', 11, 26, '나의 겨울 선곡', '주크박스를 이용하는 회원', '겨울에 듣고 싶은 곡을 재생목록에 추가해요.', '겨울 음반 프로필 배지'],
  ['autumn-photo', -20, -5, '가을 산책 사진전', '사진첩에 산책 사진을 올린 회원', '가을 풍경 사진 한 장을 사진첩에 올려요.', '가을 사진 테두리'],
];

export const campaignFilters = [
  { id: 'all', label: '전체' },
  { id: 'active', label: '진행' },
  { id: 'upcoming', label: '예정' },
  { id: 'ended', label: '종료' },
];

// 기간에서 상태를 계산하고 현재 참여 가능한 항목을 먼저 배치한다.
export function getCampaigns(type) {
  const samples = type === 'plaza-promotions' ? promotionSamples : eventSamples;
  return samples.map(([id, start, end, title, audience, instruction, reward]) => ({
    id, title, audience, instruction, reward,
    start: sampleDate(start), end: sampleDate(end),
    status: start > 0 ? 'upcoming' : end < 0 ? 'ended' : 'active',
    allowMemberComments: start <= 0 && end >= 0,
  }));
}
