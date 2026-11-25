import { defaultPortrait } from '../model/homeDemoContent';

// 미리보기와 회원 홈피에서 프로필을 공통으로 표시한다.
export function MiniHomeProfile({ home, portrait = defaultPortrait, showMood = true }) {
  return (
    <div className="preview-profile">
      {showMood && <div className="preview-mood"><span aria-hidden="true" /> {home.mood}</div>}
      <img className="profile-avatar" src={portrait} alt="" width="360" height="360" />
      <strong>{home.nickname}</strong>
      <p>{home.description}</p>
    </div>
  );
}
