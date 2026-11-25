import { useLayoutEffect, useState } from 'react';
import { Icon } from '../ui/Icon';

const storageKey = 'mapledew.site-theme';
const options = [
  ['light', '라이트'],
  ['dark', '다크'],
];

function readPreference() {
  try {
    if (localStorage.getItem(storageKey) === 'dark') return 'dark';
  } catch {
    // 저장소를 사용할 수 없는 경우에는 라이트로 시작한다.
  }
  return 'light';
}

export function ThemeSwitcher() {
  const [preference, setPreference] = useState(readPreference);

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = preference;
    document.querySelector('meta[name="theme-color"]').content = preference === 'dark' ? '#15182b' : '#fff9ef';

    function syncPreference(event) {
      if (event.key === storageKey || event.key === null) setPreference(readPreference());
    }

    window.addEventListener('storage', syncPreference);
    return () => window.removeEventListener('storage', syncPreference);
  }, [preference]);

  function changeTheme(event) {
    const value = event.target.value;
    setPreference(value);
    try { localStorage.setItem(storageKey, value); }
    catch { /* 현재 페이지에서는 선택값을 그대로 적용한다. */ }
  }

  return (
    <label className="theme-switcher">
      <span className="visually-hidden">화면 테마</span>
      <select value={preference} onChange={changeTheme}>
        {options.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <Icon name="down" size={12} />
    </label>
  );
}
