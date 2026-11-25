import { useEffect, useRef, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { shopListTabs } from '../../shop/model/shopLists';

const answers = [
  [/설치|pwa|홈 화면/i, '로그인한 뒤 메인에서 미니홈피 앱 설치를 누르세요. PC, Android, iPhone별 설치 방법을 확인할 수 있어요.'],
  [/회원가입|가입/, '상단의 회원가입에서 MapleDew 가입 화면을 열 수 있어요. 현재는 예시 계정으로 가입 흐름을 확인할 수 있어요.', '/signup', '회원가입'],
  [/로그인|비밀번호|계정/, '로그인 화면에서 예시 로그인 입력값을 펼치면 아이디와 비밀번호를 확인할 수 있어요.', '/login', '로그인'],
  [/찾|검색|닉네임|방문/, '상단의 홈피 찾기를 누르고 닉네임을 입력하세요. 자동완성에서 고르면 해당 미니홈피가 열려요.'],
  [/이슬|단풍|포인트|재화/, '이슬로 기본 꾸미기 상품을 대여하거나 소장할 수 있어요. 단풍은 기본·프리미엄 상품과 주크박스 음원의 영구 구매에 쓸 수 있어요.', '/shop/dew', '이슬 상점'],
  [/(음악|노래).*(순위|차트)|(순위|인기).*(음악|노래)/, '인기 음악에서 미니홈피 배경음악으로 많이 쓰인 곡을 일간·주간·월간 순위로 볼 수 있어요.', '/rankings/music', '인기 음악'],
  [/음악|노래|주크박스|배경음/, '주크박스 상점에서 곡을 골라 보관함에 담고 내 미니홈피의 배경음악으로 설정할 수 있어요.', '/jukebox', '주크박스'],
  [/프로모션|보상/, '광장의 프로모션에서 신규 가입과 첫 활동 보상을 확인할 수 있어요.', '/plaza/promotions', '프로모션'],
  [/이벤트|추천인|초대/, '광장의 이벤트에서 시즌 스킨과 친구 초대 혜택을 확인할 수 있어요.', '/plaza/events', '이벤트'],
  [/순위|인기/, '인기 메뉴에 오늘 방문 수 기준 미니홈피 순위와 배경음악 사용 수 기준 음악 순위가 있어요.', '/rankings/homes', '인기 미니홈피'],
];

function SupportChat({ onClose, onAuth }) {
  const input = useRef(null);
  const log = useRef(null);
  const [question, setQuestion] = useState('');
  const [exchanges, setExchanges] = useState([]);

  useEffect(() => {
    log.current.scrollTop = log.current.scrollHeight;
  }, [exchanges]);

  function submit(event) {
    event.preventDefault();
    const message = question.trim();
    if (!message) return;
    const [, reply, href, label] = answers.find(([pattern]) => pattern.test(message)) ??
      [null, '이 질문에 대한 예시 답변이 없어요. “앱 설치 방법”이나 “배경음악 설정”처럼 찾는 기능을 알려 주세요.', '/help', '고객센터'];
    setExchanges((previous) => [...previous, { message, reply, href, label }]);
    setQuestion('');
    input.current.focus();
  }

  return (
    <Dialog title="MapleDew 안내 챗봇" icon="chat" initialFocusRef={input} onClose={onClose}>
      <div className="support-chat-log" ref={log} role="log" aria-label="챗봇 대화" tabIndex={0}>
        <p className="support-reply">안녕하세요. 미니홈피 이용에 대해 질문해 주세요. 예시 답변으로 안내해 드려요.</p>
        {exchanges.map(({ message, reply, href, label }, index) => (
          <div className="support-exchange" key={index}>
            <p className="support-question"><span className="visually-hidden">나: </span>{message}</p>
            <p className="support-reply"><span className="visually-hidden">안내 챗봇: </span>{reply}{href && <a href={href} onClick={href === '/login' || href === '/signup' ? (event) => {
              event.preventDefault();
              onClose();
              onAuth(href.slice(1));
            } : undefined}>{label}<Icon name="diagonal" size={13} /></a>}</p>
          </div>
        ))}
      </div>
      <form className="support-chat-form" onSubmit={submit}>
        <label htmlFor="support-question" className="visually-hidden">챗봇에게 질문</label>
        <input id="support-question" ref={input} value={question} maxLength={240} onChange={(event) => setQuestion(event.target.value)} placeholder="질문을 입력해 주세요" />
        <button className="button button-dark" type="submit" disabled={!question.trim()}>전송</button>
      </form>
    </Dialog>
  );
}

// 화면 우측에 안내 챗봇과 맨 위로 이동 버튼을 표시한다.
export function FloatingTools({ onAuth }) {
  const [isOpen, setIsOpen] = useState(false);

  function goToTop() {
    window.scrollTo({ top: 0, behavior: 'instant' });
    document.querySelector('.site-header .brand')?.focus({ preventScroll: true });
  }

  return (
    <>
      <div className="floating-tools" role="group" aria-label="빠른 도구">
        {shopListTabs.map(({ id, icon, name }) => <a key={id} className="icon-button" href={`/account?tab=${id}`}
          aria-label={name} title={name}><Icon name={icon} /></a>)}
        <button className="icon-button" type="button" onClick={() => setIsOpen(true)} aria-label="안내 챗봇 열기" title="안내 챗봇"><Icon name="chat" /></button>
        <button className="icon-button" type="button" onClick={goToTop} aria-label="맨 위로" title="맨 위로"><Icon name="up" /></button>
      </div>
      {isOpen && <SupportChat onAuth={onAuth} onClose={() => setIsOpen(false)} />}
    </>
  );
}
