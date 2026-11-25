import { useEffect, useState } from 'react';
import { Dialog } from '../../../shared/ui/Dialog';
import { Icon } from '../../../shared/ui/Icon';
import { Sticker } from '../../../shared/ui/Sticker';
import { OfficialBanner } from '../../../shared/ui/OfficialBanner';
import {
  activityClaimed, checkoutDecor, claimDemoActivity, demoActivities, earningCounts, exchangeDemoCurrency, exchangeRate,
  nextWalletUpdate, readDemoWallet, weeklyExchangeLimit, weeklyExchangesUsed,
} from '../model/demoWallet';
import { DecorCatalog } from './DecorCatalog';
import { PaymentDialog } from './PaymentPage';
import { Pagination } from '../../../shared/ui/Pagination';
import './currency-page.css';

const dateFormat = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', dateStyle: 'medium', timeStyle: 'short' });
const number = new Intl.NumberFormat('ko-KR');

function DewEarning({ wallet, isMember, now, onClaim, onAuth, onHistory }) {
  const didAttend = isMember && activityClaimed(wallet, demoActivities[0], now);
  return (
    <section aria-label="이슬 적립 체크리스트">
      <dl className="currency-list">
        <div><dt>{didAttend ? '✓ ' : '□ '}출석 체크 <strong>+5개</strong></dt><dd>{didAttend ? '오늘 출석을 완료했어요.' : '한국 시간 기준으로 하루에 한 번 적립돼요.'}</dd></div>
        {demoActivities.slice(1).map(({ id, label, amount }) => {
          const counts = isMember ? earningCounts(wallet, id, now) : null;
          return <div key={id}><dt>{label.replace(' 예시', '')} <strong>+{amount}개</strong></dt>
            <dd>{id === 'mutual-visit' ? '같은 날 서로의 홈피에 방문하면 일촌 쌍마다 하루 한 번씩 적립돼요.' : '글이 처음 채택될 때 작성자에게 적립돼요.'}</dd>
            {counts && <dd><strong>오늘 {counts.today}건 · 전체 {counts.total}건</strong></dd>}
          </div>;
        })}
      </dl>
      {isMember ? <>
        <p className="currency-note">상호 방문과 채택은 예시로 체험할 수 있어요.</p>
        <div className="currency-actions">
          {demoActivities.map((item) => {
            const claimed = activityClaimed(wallet, item, now);
            return <button className="button button-outline" type="button" key={item.id} disabled={claimed} onClick={() => onClaim(item.id)}>
              {item.label}{claimed && ' · 적립 완료'}
            </button>;
          })}
        </div>
        <button className="button button-outline currency-history-button" type="button" onClick={onHistory}>적립·사용 내역</button>
      </> : <button className="button button-dark" type="button" onClick={onAuth}>로그인 후 적립 체험</button>}
    </section>
  );
}

function MapleExchange({ wallet, isMember, remaining, onExchange, onAuth, onHistory }) {
  const [quantity, setQuantity] = useState('1');
  const amount = Number(quantity);
  const limit = Math.floor(wallet.dewBalance / exchangeRate.dew);
  const valid = Number.isSafeInteger(amount) && amount > 0 && amount <= limit && remaining > 0;
  return (
    <section className="currency-card" aria-labelledby="maple-exchange">
      <h2 id="maple-exchange">이슬을 단풍으로 교환</h2>
      <p className="currency-exchange-rate"><Sticker name="drop" size={31} /> 이슬 {exchangeRate.dew}개 <Icon name="arrow" size={17} /> 단풍 {exchangeRate.maple}개</p>
      <p className="currency-note">한국 시간 기준 매주 월요일부터 5건까지 교환할 수 있어요. 한 건에서 바꿀 수량은 보유 이슬 범위 안에서 선택할 수 있어요.</p>
      {isMember ? (
        <form className="currency-exchange" onSubmit={(event) => { event.preventDefault(); if (valid) onExchange(amount); }}>
          <p>이번 주 <strong>{remaining}건 남음</strong> · 보유 이슬 <strong>{number.format(wallet.dewBalance)}개</strong></p>
          <label>교환 단위 수 <input aria-describedby="maple-quote" type="number" min="1" max={Math.max(1, limit)} step="1"
            value={quantity} onChange={(event) => setQuantity(event.target.value)} /></label>
          <p id="maple-quote" aria-live="polite">{valid ? `받을 단풍 ${number.format(amount * exchangeRate.maple)}개 · 교환 1건 사용` : '이슬 100개마다 단풍 10개로 교환돼요.'}</p>
          <div className="currency-actions">
            <button className="button button-dark" type="submit" disabled={!valid}>교환하기</button>
            <button className="button button-outline" type="button" onClick={onHistory}>교환 내역</button>
          </div>
          {remaining === 0 ? <p className="currency-note">이번 주 교환 횟수를 모두 사용했어요.</p>
            : limit === 0 && <p className="currency-note">한 번 교환하려면 이슬 {exchangeRate.dew}개가 필요해요.</p>}
        </form>
      ) : <button className="button button-dark" type="button" onClick={onAuth}>로그인 후 교환 체험</button>}
    </section>
  );
}

function CurrencyHistory({ wallet, isDew, onBack }) {
  const [page, setPage] = useState(0);
  const change = (label, value) => value ? `${label} ${value > 0 ? '+' : ''}${number.format(value)}개` : null;
  const title = isDew ? '최근 적립·사용 내역' : '최근 교환 내역';
  const records = isDew ? wallet.activity.filter(({ dew }) => dew).map(({ date, label, dew, maple }) => ({
    date, label, amount: [change('이슬', dew), change('단풍', maple)].filter(Boolean).join(' · '),
  })) : wallet.exchanges.map(({ date, dew, maple }) => ({
    date, label: '이슬 → 단풍 교환', amount: `이슬 ${number.format(dew)}개 → 단풍 ${number.format(maple)}개`,
  }));
  return (
    <div className="currency-history-view">
    <section className="currency-card currency-history" aria-labelledby="currency-history">
      <h3 id="currency-history">{title}</h3>
      {!records.length && <p className="board-note">{isDew ? '적립·사용 내역' : '교환 내역'}이 없어요.</p>}
      {records.length > 0 && <ul>{records.slice(page * 8, (page + 1) * 8).map(({ date, label, amount }, index) => (
        <li key={`${date}-${index}`}>
          <span><strong>{label}</strong> <time dateTime={new Date(date).toISOString()}>{dateFormat.format(date)}</time></span>
          <span>{amount}</span>
        </li>
      ))}</ul>}
      <Pagination page={page} count={Math.ceil(records.length / 8)} onChange={setPage} label={`${title} 페이지`} />
    </section>
    <button className="button button-outline currency-history-back" type="button" onClick={onBack}>돌아가기</button>
    </div>
  );
}

export function CurrencyPage({ type, title, catalog, isAdmin, isMember, onAuth, appHref }) {
  const [wallet, setWallet] = useState(readDemoWallet);
  const [feedback, setFeedback] = useState('');
  const [exchangeFeedback, setExchangeFeedback] = useState(false);
  const [failure, setFailure] = useState('');
  const [decorError, setDecorError] = useState('');
  const [exchangeAmount, setExchangeAmount] = useState(0);
  const [showCurrency, setShowCurrency] = useState(() => ['#dew-earning', '#maple-exchange'].includes(location.hash));
  const [history, setHistory] = useState(false);
  const [showCharge, setShowCharge] = useState(false);
  const [now, setNow] = useState(Date.now);
  const isDew = type === 'shop-dew';
  const remaining = weeklyExchangeLimit - weeklyExchangesUsed(wallet, now);
  const cost = exchangeAmount * exchangeRate.dew;

  useEffect(() => {
    if (!isMember) return undefined;
    const timer = window.setTimeout(() => setNow(Date.now()), Math.max(1, nextWalletUpdate(wallet, now) - Date.now()));
    function refresh(event) {
      if (event.persisted) {
        setWallet(readDemoWallet());
        setNow(Date.now());
      }
    }
    window.addEventListener('pageshow', refresh);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pageshow', refresh);
    };
  }, [wallet, now, isMember]);

  function updateWallet(work, message = '', reportFailure = setFailure) {
    try {
      setWallet(work());
      setNow(Date.now());
      setFeedback(message);
      setFailure('');
      reportFailure('');
      return true;
    } catch (error) {
      reportFailure(error.message);
      return false;
    }
  }

  function confirmExchange(amount) {
    setFailure('');
    if (amount) setExchangeFeedback(false);
    setExchangeAmount(amount);
  }

  return (
    <section className="currency-page container" aria-labelledby="currency-title">
      <OfficialBanner id="currency-title" title={title} art={isDew ? 'dew' : 'maple'} icon={isDew ? 'drop' : 'maple'}
        description={isDew ? '미니룸 소품부터 아바타 의상까지, 마음에 드는 기본 아이템을 대여하거나 소장하세요.' : '미니홈피 스킨, 미니룸 꾸미기 세트, 기본 아이템을 단풍으로 소장하세요.'}>
        <div className="currency-banner-actions">
          {isMember && <p className="currency-balance">체험 잔액 <strong>이슬 {number.format(wallet.dewBalance)}개 · 단풍 {number.format(wallet.balance)}개</strong></p>}
          <button className="button button-outline currency-guide" type="button" aria-haspopup="dialog"
            onClick={() => { setFailure(''); setExchangeFeedback(false); setShowCurrency(true); }}><Icon name="alert" size={19} />{isDew ? '이슬 모으기' : '단풍 교환'}</button>
          {!isDew && <button className="button button-outline" type="button" aria-haspopup="dialog" onClick={() => setShowCharge(true)}>단풍 충전</button>}
        </div>
      </OfficialBanner>
      <nav className="currency-navigation" aria-label="상점">
        <a href="/shop/dew" aria-current={isDew ? 'page' : undefined}>이슬 상점</a>
        <a href="/shop/maple" aria-current={isDew ? undefined : 'page'}>단풍 상점</a>
      </nav>
      <p className="currency-note">구매·대여 내역은 현재 탭에서 체험할 수 있어요.</p>
      {feedback && <p className="shop-notice" role="status">{feedback}</p>}
      {failure && !showCurrency && <p className="shop-error" role="alert">{failure}</p>}
      <DecorCatalog catalog={catalog} isAdmin={isAdmin} currency={isDew ? 'dew' : 'maple'} wallet={wallet} now={now} isMember={isMember} appHref={appHref} onAuth={onAuth}
        error={decorError} clearError={() => setDecorError('')}
        onPurchase={(item, currency, days, price) => updateWallet(() => checkoutDecor(item.id, currency, days, price),
          days ? '대여 기간을 보관함에 반영했어요.' : '보관함에 상품을 담았어요.', setDecorError)} />
      {showCharge && <PaymentDialog isMember={isMember} onAuth={onAuth} onClose={() => setShowCharge(false)} />}
      {showCurrency && <Dialog title={history ? (isDew ? '적립·사용 내역' : '교환 내역') : isDew ? '이슬 모으기' : exchangeAmount ? '단풍 교환 확인' : '단풍 교환'} wide icon="alert"
        onClose={() => { confirmExchange(0); setHistory(false); setShowCurrency(false); }}>
      {history ? <CurrencyHistory wallet={wallet} isDew={isDew} onBack={() => setHistory(false)} />
      : isDew ? <DewEarning wallet={wallet} isMember={isMember} now={now} onAuth={onAuth} onHistory={() => setHistory(true)}
        onClaim={(id) => updateWallet(() => claimDemoActivity(id))} />
      : exchangeAmount > 0 && isMember ? <>
        <p className="dialog-message">이슬 {number.format(cost)}개를 차감하고 단풍 {number.format(exchangeAmount * exchangeRate.maple)}개를 받아요.</p>
        <p className="currency-note">교환 1건 사용 · 교환 후 이번 주 {Math.max(0, remaining - 1)}건 남아요.</p>
        {failure && <p className="shop-error" role="alert">{failure}</p>}
        <div className="currency-actions">
          <button className="button button-outline" type="button" onClick={() => confirmExchange(0)}>취소</button>
          <button className="button button-dark" type="button" disabled={wallet.dewBalance < cost || remaining <= 0}
            onClick={() => {
              if (updateWallet(() => exchangeDemoCurrency(exchangeAmount))) {
                confirmExchange(0);
                setExchangeFeedback(true);
              }
            }}>교환 확정</button>
        </div>
      </> : <MapleExchange wallet={wallet} isMember={isMember} remaining={remaining} onAuth={onAuth}
        onExchange={confirmExchange} onHistory={() => setHistory(true)} />}
      {exchangeFeedback && !history && !exchangeAmount && <p className="currency-exchange-feedback" role="status">단풍으로 교환했어요.</p>}
      {failure && !exchangeAmount && <p className="shop-error" role="alert">{failure}</p>}
      </Dialog>}
    </section>
  );
}
