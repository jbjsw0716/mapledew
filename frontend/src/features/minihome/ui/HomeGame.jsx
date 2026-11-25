import { useState } from 'react';

const words = ['사과', '과자', '자동차', '차표', '표지', '지구', '구름'];
const responses = ['자전거', '거울', '울타리', '나무', '하늘', '지구', '구름', '모자', '바다', '오리', '리본', '본능', '기차', '차표', '표지', '도시', '시계', '이슬', '슬기', '기분', '분수', '수박', '박수'];

// 입력한 단어와 예시 단어로 끝말잇기를 진행한다.
export function HomeGame({ isCompact }) {
  const [history, setHistory] = useState([words[0]]);
  const [input, setInput] = useState('');
  const [notice, setNotice] = useState('');
  const [finished, setFinished] = useState(false);
  const current = history.at(-1);

  // 입력 조건을 확인하고 다음 예시 단어를 고른다.
  function play(event) {
    event.preventDefault();
    const word = input.trim();
    if (!/^[가-힣]{2,12}$/.test(word) || !word.startsWith(current.at(-1)) || history.includes(word)) {
      setNotice(`‘${current.at(-1)}’로 시작하는 새로운 한글 단어를 입력해 주세요.`);
      return;
    }
    const answer = [...words, ...responses].find((item) => item.startsWith(word.at(-1)) && item !== word && !history.includes(item));
    setHistory([...history, word, ...(answer ? [answer] : [])]);
    setInput('');
    setFinished(!answer);
    setNotice(answer ? `컴퓨터가 ‘${answer}’로 이었어요.` : '준비된 응답 단어가 없어 이번 판을 마쳤어요.');
  }

  // 첫 제시어로 게임을 다시 시작한다.
  function reset() {
    setHistory([words[0]]);
    setInput('');
    setNotice('');
    setFinished(false);
  }

  return (
    <>
      <h2 className="preview-section-title">끝말잇기</h2>
      <div className="home-game">
        <p>마지막 글자 <b>‘{current.at(-1)}’</b>로 시작하는 단어를 이어 보세요.</p>
        <strong className="game-word">{current}</strong>
        {!isCompact && <>
          <form onSubmit={play}>
            <input aria-label="끝말잇기 단어" value={input} disabled={finished} maxLength={12} onChange={(event) => setInput(event.target.value)} />
            <button type="submit" disabled={finished || !input.trim()}>잇기</button>
            <button type="button" onClick={reset}>다시 시작</button>
          </form>
          <p role="status">{notice}</p>
        </>}
      </div>
    </>
  );
}
