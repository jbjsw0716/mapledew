// 상점과 순위에서 공유하는 예시 곡이다.
const originalTracks = [
  { id: 'orange', title: '주황빛 오후', artist: '봄이', theme: 'peach', genre: '어쿠스틱', price: 35, homeCount: 128 },
  { id: 'night', title: '별이 켜지는 시간', artist: '달콩', theme: 'lilac', genre: '피아노', price: 30, homeCount: 107 },
  { id: 'walk', title: '여름의 산책', artist: '여름', theme: 'mint', genre: '로파이', price: 25, homeCount: 93 },
  { id: 'pages', title: '종이 위의 멜로디', artist: '가람', theme: 'mint', genre: '피아노', price: 25, homeCount: 77 },
  { id: 'tide', title: '흰 파도', artist: '소라', theme: 'lilac', genre: '어쿠스틱', price: 35, homeCount: 71 },
  { id: 'tea', title: '식어가는 찻잔', artist: '다미', theme: 'peach', genre: '로파이', price: 25, homeCount: 65 },
  { id: 'bloom', title: '꽃이 피는 골목', artist: '나리', theme: 'mint', genre: '어쿠스틱', price: 30, homeCount: 58 },
  { id: 'cloud', title: '구름 아래', artist: '하늘', theme: 'lilac', genre: '피아노', price: 30, homeCount: 52 },
  { id: 'saturday', title: '느린 토요일', artist: '마루', theme: 'peach', genre: '로파이', price: 25, homeCount: 47 },
  { id: 'river', title: '강가의 반짝임', artist: '윤슬', theme: 'mint', genre: '어쿠스틱', price: 35, homeCount: 31 },
  { id: 'window', title: '창가에 남은 온기', artist: '희수', theme: 'lilac', genre: '피아노', price: 25, homeCount: 25 },
  { id: 'rain', title: '우산 위의 작은 소리', artist: '단비', theme: 'peach', genre: '로파이', price: 30, homeCount: 19 },
];

const newTitles = [
  '종이비행기', '돌아가는 버스', '새벽 편지', '푸른 커튼', '느린 파란색', '밤 공원',
  '비밀 정원', '계단 끝에서', '유리병 속 바다', '잎새를 따라서', '플랫폼 3번', '낮은 목소리',
  '물 위의 달', '연필 자국', '바람의 속도', '작은 불빛', '메모 한 줄', '한밤의 엽서',
  'After the Tone', 'Cloud Nine', '그림자 놀이', 'Weekend Drive', '오후 세 시', 'Replay',
  '우리의 속도', 'Blue Receiver', '살며시 닫힌 문', 'Stay a Little', '하루의 모서리', 'Slow Signal',
  '나란히 걷는 밤', 'Neon Letter', '골목 건너', 'Velvet Taxi', '버튼 하나', 'Daydream Loop',
  '괄호 속 이야기', 'Last Train', '둘만 아는 말', 'Pocket Radio', '숨은 페이지', 'Tiny Universe',
  '여기서부터', 'Cherry Soda', '보통의 마음', 'Silver Lining', '열두 시의 창가', 'Good Company',
  '도시의 자장가', 'Quiet Arcade', '서랍 속 사진', 'Dot Dot Dot', '조금 늦은 인사', 'Night Bicycle',
  '너의 빈자리', 'Paper Planets', '불 꺼진 놀이터', 'Soft Landing', '그때 그 번호', 'Open Channel',
  '한 칸 옆자리', 'Stereo Hearts', '비밀 댓글', 'Orange Peel', '절반의 이유', 'Pixel Postcard',
  '제목 없는 메일', 'Moon Replay', '벽에 걸린 시간', 'Distant Call', '청록색 양말', 'Blue Cassette',
  '나보다 느린 시계', 'Butterfly Mode', '가만히 건넨 말', 'Static Garden', '우리만의 지도', 'Satellite Notes',
  '하루 끝자락', 'Midnight Polaroid', '다시 듣기', 'Full Circle', '다음 역에서', 'Day One Again',
  '신호를 기다려', 'Watercolour', '언젠가 답장', 'In the Same Room',
];
const artists = ['라온', '노을', '다온', '은하', '온유', '잔별', '산들', '구름', '소담', '하루', '나무', '솔잎', '수풀', '윤달', '파랑', '해솔', '반디', '별빛', 'June Static', 'Mina Blue', 'Tape Club', 'Rin & Co.', 'Low Signal', 'NOVA'];
const genres = ['발라드', '팝', '랩·힙합', 'R&B·소울', '댄스', '재즈', '록', '일렉트로닉', '인디', '어쿠스틱', '피아노', '로파이'];
const themes = ['peach', 'lilac', 'mint'];

export const demoTracks = [
  ...originalTracks,
  ...newTitles.map((title, index) => ({
    id: `catalog-${index + 1}`,
    title,
    artist: artists[index % artists.length],
    genre: genres[index % genres.length],
    theme: themes[index % themes.length],
    price: 15 + (index * 7 % 8) * 5,
    homeCount: 4 + (index * 13 % 49),
  })),
].map((track, index) => ({
  ...track,
  duration: 141 + (index * 29 % 129),
  purchaseCount: 17 + (index * 67 % 310),
  cover: `/media/covers/cover-${(index * 5 % 16) + 1}.webp`,
  sample: `/media/previews/${track.id}.wav`,
  source: index < originalTracks.length ? `/media/music/${track.id}.wav` : `/media/previews/${track.id}.wav`,
}));
