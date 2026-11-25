const paths = {
  home: 'm3 10 9-7 9 7v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M9 21v-7h6v7',
  search: 'M21 21l-4.3-4.3 M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0z',
  arrow: 'M4 12h15m-6-6 6 6-6 6',
  diagonal: 'M6 18 18 6M8 6h10v10',
  close: 'm6 6 12 12M18 6 6 18',
  diary: 'M6 3h13v18H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zm1 0v18m3-13h6m-6 4h6',
  photo: 'M4 4h16v16H4z M8 9h.01 M4 16l4-4 4 4 3-3 5 5',
  chat: 'M20 11.5a7.5 7.5 0 0 1-7.5 7.5H5l1.4-3.5A7.5 7.5 0 1 1 20 11.5z M9 11h.01m3.5 0h.01m3.5 0h.01',
  heart: 'M20.8 8.5c0 4.4-8.8 9.7-8.8 9.7S3.2 12.9 3.2 8.5a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2z',
  cart: 'M2 4h3l3 11h10l3-8H6M9 20h.01M18 20h.01',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v5l3 2',
  sliders: 'M4 6h16M4 12h16M4 18h16M8 4v4M16 10v4M10 16v4',
  alert: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM12 7v6m0 3h.01',
  music: 'M9 17V5l11-2v12M9 17a3 2 0 1 1-6 0 3 2 0 0 1 6 0zm11-2a3 2 0 1 1-6 0 3 2 0 0 1 6 0z',
  drop: 'M12 3C10 7 5 10.7 5 15a7 7 0 1 0 14 0c0-4.3-5-8-7-12z',
  crown: 'm3 7 4.5 4.5L12 5l4.5 6.5L21 7l-2 12H5zM5 16h14',
  flame: 'M12 22a7 7 0 0 0 7-7c0-4-4-6-4-10-1 3-3 4-3 4l-2-6C8 7 5 10 5 15a7 7 0 0 0 7 7zm0 0c-3 0-4-4 0-7 4 3 3 7 0 7z',
  sparkles: 'M12 2c0 6-3 9-9 9 6 0 9 3 9 9 0-6 3-9 9-9-6 0-9-3-9-9zM19 15v7m-3.5-3.5h7M4 3v5M1.5 5.5h5',
  megaphone: 'M4 10v5h4l9 4V6l-9 4zm4 5 2 6h3l-2-5m9-8 2-2m-2 7h3m-3 4 2 2',
  copy: 'M8 8h12v12H8z M16 8V4H4v12h4',
  up: 'M12 19V5m-6 6 6-6 6 6',
  left: 'm15 18-6-6 6-6',
  right: 'm9 6 6 6-6 6',
  down: 'm6 9 6 6 6-6',
  play: 'm8 5 12 7-12 7z',
  pause: 'M9 5v14m6-14v14',
  volume: 'M4 9h4l5-4v14l-5-4H4zm12-1a5 5 0 0 1 0 8m2-10a8 8 0 0 1 0 12',
  muted: 'M4 9h4l5-4v14l-5-4H4zm12 1 4 4m0-4-4 4',
  profile: 'M16 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
  people: 'M13.5 7a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zM3 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2M16 4a3.5 3.5 0 0 1 0 7m3 3a5 5 0 0 1 3 5v2',
  lock: 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5zM12 14v3',
  eye: 'M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0z',
  'eye-off': 'M3 3l18 18M10 6.2c.6-.1 1.3-.2 2-.2 6.5 0 10 6 10 6a16 16 0 0 1-3 3.3M15.5 17.5a11 11 0 0 1-3.5.5C5.5 18 2 12 2 12a16 16 0 0 1 4.2-4.2M9 12a3 3 0 0 0 3 3',
  game: 'M7 6h10a3 3 0 0 1 3 2.4l1.3 7a2.5 2.5 0 0 1-4.1 2.3L15 16H9l-2.2 1.7a2.5 2.5 0 0 1-4.1-2.3l1.3-7A3 3 0 0 1 7 6zM6 11h4m-2-2v4m7-2h.01m3 2h.01',
};

// 공통 선형 아이콘을 이름으로 선택한다.
export function Icon({ name, size = 20, filled = false }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {filled && name === 'cart' && <path d="M6.15 8H20l-2 7H8Z" fill="currentColor" stroke="none" />}
      <path d={paths[name]} fill={filled && name === 'heart' ? 'currentColor' : undefined} />
    </svg>
  );
}
